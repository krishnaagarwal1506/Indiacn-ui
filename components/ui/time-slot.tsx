'use client';

import { cva } from 'class-variance-authority';
import { ArrowLeft, ArrowRight, Check, CircleCheck } from 'lucide-react';
import {
  ComponentProps,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Button } from '@/components/ui/button';
import { addDays, addMonths, isSameDay } from '@/components/ui/calendar';
import { Label1, Label2, Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 time slot. Weekly: a card (12px radius, 24px padding) with an 80px
 * time column and a column of at least 120px per day, 8px apart; 60px cells
 * with 8px radius. Limited cells use the warning colour, unavailable and weekly
 * off cells neutral-200, holidays warning-50, the selected cell primary-50 with a
 * primary border and a check. At 768px and below it shows one day at a time, with
 * 72px cells and arrows to change day. Compact: a calendar (40px days, 4px
 * radius) beside a two-column list of times with 22px count badges, on a 860px
 * card with the l2 shadow; at 768px and below one pane shows at a time.
 *
 * Departures from 3.4: both are keyboard grids with one tab stop, and every slot
 * is a button whose name has the day, the time and the slots left (3.4's compact
 * dates and times are plain divs); limited text uses `warning-text` (3.4's
 * orange-600 is 2.4:1); a closed day repeats its reason in text for screen
 * readers; and the compact view has a way back to the calendar on small screens.
 */

interface ITimeSlot {
  /** Start time as 24-hour `HH:mm`. */
  time: string;
  /** Places left. `0` shows the slot as unavailable. */
  available: number;
}

type TTimeSlotClosure = 'holiday' | 'weekly-off';

interface ITimeSlotDay {
  date: Date;
  slots?: ITimeSlot[];
  /** Closes the whole day. */
  closed?: TTimeSlotClosure;
  /** Name of the closure, such as the holiday. */
  closedReason?: string;
}

interface ITimeSlotValue {
  date: Date;
  time: string;
}

/** Every text in the component, for translation. */
interface ITimeSlotLabels {
  available: string;
  back: string;
  cancel: string;
  confirm: string;
  holiday: string;
  limited: string;
  nextDay: string;
  nextMonth: string;
  noSlots: string;
  pickDate: string;
  previousDay: string;
  previousMonth: string;
  selected: string;
  slots: (count: number) => string;
  time: string;
  today: string;
  weeklyOff: string;
}

const DEFAULT_LABELS: ITimeSlotLabels = {
  available: 'Available',
  back: 'Back to calendar',
  cancel: 'Cancel',
  confirm: 'Confirm',
  holiday: 'Public holiday',
  limited: 'Limited slots',
  nextDay: 'Next day',
  nextMonth: 'Next month',
  noSlots: 'No slots available',
  pickDate: 'Pick a date to see its times',
  previousDay: 'Previous day',
  previousMonth: 'Previous month',
  selected: 'Selected',
  slots: count => (count === 1 ? '1 slot' : `${count} slots`),
  time: 'Time',
  today: 'Today',
  weeklyOff: 'Weekly off',
};

const DEFAULT_LOCALE = 'en-IN';
const DEFAULT_LIMITED_AT = 2;
const DAYS_IN_WEEK = 7;
/** Matches the `mobile:` variant. */
const MOBILE_QUERY = '(max-width: 768px)';

/** A date in the given locale. */
const formatDate = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, options).format(date);

/** `14:30` as `2:30 PM`. */
function formatSlotTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const clockHour = hours % 12 === 0 ? 12 : hours % 12;

  return `${clockHour}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

interface ITimeSlotBaseProps extends Omit<ComponentProps<'div'>, 'defaultValue'> {
  /** The days on offer, each with its slots or the reason it is closed. */
  days: ITimeSlotDay[];
  /** The chosen slot. Pass `null` for none; leave it out to let the component keep it. */
  value?: ITimeSlotValue | null;
  defaultValue?: ITimeSlotValue | null;
  onValueChange?: (value: ITimeSlotValue | null) => void;
  /** Adds a Confirm button, disabled until a slot is chosen. */
  onConfirm?: (value: ITimeSlotValue) => void;
  /** Adds a Cancel button. */
  onCancel?: () => void;
  /** Slots with this many places or fewer are marked as limited. */
  limitedAt?: number;
  /** BCP 47 locale for day and month names. */
  locale?: string;
  formatTime?: (time: string) => string;
  labels?: Partial<ITimeSlotLabels>;
  /** The day to mark as today. Defaults to the current day. */
  today?: Date;
}

/** Controlled or uncontrolled value. */
function useSlotValue({
  value,
  defaultValue = null,
  onValueChange,
}: Pick<ITimeSlotBaseProps, 'value' | 'defaultValue' | 'onValueChange'>) {
  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;

  const setValue = useCallback(
    (next: ITimeSlotValue | null) => {
      if (value === undefined) setOwn(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  return [current, setValue] as const;
}

interface ITimeSlotFooterProps {
  labels: ITimeSlotLabels;
  value: ITimeSlotValue | null;
  className?: string;
  onConfirm?: (value: ITimeSlotValue) => void;
  onCancel?: () => void;
}

/** Cancel and Confirm. */
function TimeSlotFooter({ labels, value, className, onConfirm, onCancel }: ITimeSlotFooterProps) {
  const handleConfirm = () => {
    if (value) onConfirm?.(value);
  };
  if (!onConfirm && !onCancel) return null;

  return (
    <div className={className}>
      {onCancel && (
        <Button type='button' variant='outline' color='neutral' onClick={onCancel}>
          {labels.cancel}
        </Button>
      )}
      {onConfirm && (
        <Button type='button' disabled={!value} onClick={handleConfirm}>
          {labels.confirm}
        </Button>
      )}
    </div>
  );
}

/** One swatch and its meaning. */
function LegendItem({ swatch, children }: { swatch: string; children: ReactNode }) {
  return (
    <div className='text-neutral mobile:gap-2 mobile:text-[0.6875rem]/4 flex items-center gap-2 text-sm/5'>
      <div
        aria-hidden
        className={cn('flex size-4 shrink-0 items-center justify-center rounded-[0.25rem]', swatch)}
      />
      {children}
    </div>
  );
}

const CELL_VARIANTS = cva(
  'mobile:min-h-18 mobile:p-4 flex min-h-15 w-full flex-col items-center justify-center gap-1 rounded-[0.5rem] border px-4 py-3 text-center text-xs/4 font-medium transition-colors motion-reduce:transition-none',
  {
    variants: {
      state: {
        available:
          'bg-neutral-0 hover:border-primary-300 hover:bg-primary-50 cursor-pointer border-neutral-200 text-neutral-600',
        limited:
          'bg-neutral-0 hover:border-primary-300 hover:bg-primary-50 text-warning-text cursor-pointer border-neutral-200',
        selected: 'border-primary bg-primary-50 text-primary cursor-pointer font-bold',
        none: 'bg-neutral-subtle border-transparent text-neutral-600',
        holiday: 'bg-warning-50 text-neutral border-transparent',
        'weekly-off': 'bg-neutral-subtle text-neutral border-transparent',
      },
    },
  },
);

interface IWeeklySlotProps {
  day: number;
  row: number;
  date: Date;
  slot: ITimeSlot;
  name: string;
  timeText: string;
  countText: string;
  selected: boolean;
  limited: boolean;
  tabbable: boolean;
  onSelect: (value: ITimeSlotValue) => void;
}

/** A bookable cell in the week. */
function WeeklySlot({
  day,
  row,
  date,
  slot,
  name,
  timeText,
  countText,
  selected,
  limited,
  tabbable,
  onSelect,
}: IWeeklySlotProps) {
  const handleClick = () => onSelect({ date, time: slot.time });

  return (
    <button
      type='button'
      data-day={day}
      data-row={row}
      aria-label={name}
      aria-pressed={selected}
      tabIndex={tabbable ? 0 : -1}
      onClick={handleClick}
      className={cn(
        CELL_VARIANTS({ state: selected ? 'selected' : limited ? 'limited' : 'available' }),
        'focus-visible:shadow-focus-ring focus-visible:outline-hidden',
      )}
    >
      <Label1 className='text-neutral mobile:block hidden font-bold tracking-normal'>
        {timeText}
      </Label1>
      <Label2
        className={cn('inline-flex items-center gap-2 tracking-normal', selected && 'font-bold')}
      >
        {selected && <CircleCheck aria-hidden className='size-4' />}
        {countText}
      </Label2>
    </button>
  );
}

/**
 * A week of appointment slots, one column per day (UX4G 3.4 Time Slot, weekly
 * expanded). Arrow keys move between free slots; Enter or Space chooses one.
 * Name it with `aria-label`.
 */
function TimeSlotWeekly({
  className,
  days,
  value: valueProp,
  defaultValue,
  onValueChange,
  onConfirm,
  onCancel,
  limitedAt = DEFAULT_LIMITED_AT,
  locale = DEFAULT_LOCALE,
  formatTime = formatSlotTime,
  labels: labelsProp,
  today: todayProp,
  'aria-label': ariaLabel = 'Appointment times',
  ...props
}: ITimeSlotBaseProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [value, setValue] = useSlotValue({ value: valueProp, defaultValue, onValueChange });
  const [today] = useState(() => todayProp ?? new Date());
  const [shownDay, setShownDay] = useState(() =>
    Math.max(
      0,
      days.findIndex(day => isSameDay(day.date, value?.date)),
    ),
  );
  const [focusCell, setFocusCell] = useState<{ day: number; row: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const times = useMemo(
    () => [...new Set(days.flatMap(day => day.slots?.map(slot => slot.time) ?? []))].sort(),
    [days],
  );
  const slotAt = (day: number, row: number) => {
    const entry = days[day];
    if (!entry || entry.closed) return undefined;
    const slot = entry.slots?.find(item => item.time === times[row]);

    return slot && slot.available > 0 ? slot : undefined;
  };

  // Fewer days can arrive than were shown before, so keep the index in range.
  const activeDay = Math.min(shownDay, Math.max(days.length - 1, 0));

  /** The grid's one tab stop: last focused slot, else the chosen one, else the first free one. */
  const tabStop = (() => {
    if (focusCell && slotAt(focusCell.day, focusCell.row)) return focusCell;
    const chosen = {
      day: days.findIndex(day => isSameDay(day.date, value?.date)),
      row: times.indexOf(value?.time ?? ''),
    };
    if (slotAt(chosen.day, chosen.row)) return chosen;
    // Start from the day shown on small screens, where the other days are hidden.
    for (let offset = 0; offset < days.length; offset += 1) {
      const day = (activeDay + offset) % days.length;
      const row = times.findIndex((_, index) => slotAt(day, index));
      if (row !== -1) return { day, row };
    }

    return null;
  })();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const origin = (event.target as HTMLElement).closest<HTMLElement>('button[data-day]');
    if (!origin) return;
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    let day = Number(origin.dataset.day);
    let row = Number(origin.dataset.row);
    let step = steps[event.key];
    if (event.key === 'Home') {
      day = -1;
      step = [1, 0];
    } else if (event.key === 'End') {
      day = days.length;
      step = [-1, 0];
    }
    if (!step) return;
    event.preventDefault();

    // Skip closed days and full slots until a free one or the edge.
    do {
      day += step[0];
      row += step[1];
    } while (day >= 0 && day < days.length && row >= 0 && row < times.length && !slotAt(day, row));
    if (!slotAt(day, row)) return;

    setFocusCell({ day, row });
    setShownDay(day);
    // The next day is hidden on small screens until React shows it.
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLElement>(`button[data-day="${day}"][data-row="${row}"]`)
        ?.focus();
    });
  };

  const showDay = (day: number) => {
    setShownDay(day);
    setFocusCell(null);
  };
  const handlePreviousDay = () => showDay(Math.max(activeDay - 1, 0));
  const handleNextDay = () => showDay(Math.min(activeDay + 1, days.length - 1));

  const closureText = (day: ITimeSlotDay) =>
    day.closed === 'holiday' ? labels.holiday : labels.weeklyOff;
  const dayText = (date: Date) =>
    `${formatDate(date, locale, { weekday: 'short' })} ${formatDate(date, locale, { day: 'numeric', month: 'short' })}`;

  const shown = days[activeDay];
  /** The row that shows a closed day's reason, as in 3.4. */
  const reasonRow = Math.floor(times.length / 2);

  return (
    <div
      data-slot='time-slot-weekly'
      className={cn(
        'bg-neutral-0 mobile:rounded-none mobile:border-0 mobile:p-4 w-full rounded-[0.75rem] border border-neutral-200 p-6',
        className,
      )}
      {...props}
    >
      <div className='mobile:flex mb-5 hidden items-center justify-between border-b border-neutral-200 pb-4'>
        <Button
          type='button'
          iconButton
          variant='text'
          color='neutral'
          aria-label={labels.previousDay}
          disabled={activeDay === 0}
          onClick={handlePreviousDay}
        >
          <ArrowLeft aria-hidden className='rtl:rotate-180' />
        </Button>
        <div aria-live='polite' className='flex flex-col items-center'>
          <Label1 className='text-neutral text-lg/6 font-bold tracking-normal'>
            {shown && dayText(shown.date)}
          </Label1>
          {shown && isSameDay(shown.date, today) && (
            <Label1 className='text-success-text tracking-normal'>{labels.today}</Label1>
          )}
        </div>
        <Button
          type='button'
          iconButton
          variant='text'
          color='neutral'
          aria-label={labels.nextDay}
          disabled={activeDay >= days.length - 1}
          onClick={handleNextDay}
        >
          <ArrowRight aria-hidden className='rtl:rotate-180' />
        </Button>
      </div>

      {/* The padding keeps focus rings from being clipped by the scroller. */}
      {/* `relative` keeps the sr-only labels inside the scroll area, so they cannot widen the page. */}
      <div className='mobile:max-h-[33.5rem] mobile:overflow-y-auto relative overflow-x-auto p-1 pb-4'>
        <div
          ref={gridRef}
          role='grid'
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
          className='mobile:flex mobile:flex-col mobile:gap-4 grid gap-2'
          style={{ gridTemplateColumns: `5rem repeat(${days.length}, minmax(7.5rem, 1fr))` }}
        >
          <div role='row' className='mobile:hidden contents'>
            <div
              role='columnheader'
              className='bg-neutral-0 mobile:hidden sticky left-0 z-2 min-h-15'
            >
              <Label2 className='sr-only'>{labels.time}</Label2>
            </div>
            {days.map((day, index) => (
              <div
                key={index}
                role='columnheader'
                className={cn(
                  'mobile:hidden flex min-h-15 flex-col items-center justify-center gap-1 rounded-[0.5rem] p-3 text-center',
                  day.closed === 'holiday' ? 'bg-warning-50' : 'bg-neutral-100',
                )}
              >
                <Label1 className='text-neutral leading-4.5 font-bold tracking-normal'>
                  {formatDate(day.date, locale, { weekday: 'short' })}
                </Label1>
                <Label3 className='leading-3.5 tracking-normal text-neutral-700'>
                  {formatDate(day.date, locale, { day: 'numeric', month: 'short' })}
                </Label3>
              </div>
            ))}
          </div>

          {times.map((time, row) => (
            <div key={time} role='row' className='contents'>
              <div
                role='rowheader'
                className='bg-neutral-0 mobile:hidden sticky left-0 z-2 flex items-center justify-end pe-3'
              >
                <Label1 className='leading-4.5 font-bold tracking-normal whitespace-nowrap text-neutral-700'>
                  {formatTime(time)}
                </Label1>
              </div>
              {days.map((day, index) => {
                const slot = slotAt(index, row);
                const hiddenDay = index !== activeDay && 'mobile:hidden';

                if (day.closed) {
                  const isReason = row === reasonRow;
                  const reason = day.closedReason
                    ? `${closureText(day)}: ${day.closedReason}`
                    : closureText(day);

                  return (
                    <div
                      key={index}
                      role='gridcell'
                      className={cn(
                        CELL_VARIANTS({ state: day.closed }),
                        hiddenDay,
                        !isReason && 'mobile:hidden',
                      )}
                    >
                      {isReason ? (
                        <>
                          <Label2 className='font-bold tracking-normal'>{closureText(day)}</Label2>
                          {day.closedReason && (
                            <Label2 className='tracking-normal'>{day.closedReason}</Label2>
                          )}
                        </>
                      ) : (
                        <Label2 className='sr-only'>{reason}</Label2>
                      )}
                    </div>
                  );
                }

                if (!slot) {
                  return (
                    <div
                      key={index}
                      role='gridcell'
                      className={cn(CELL_VARIANTS({ state: 'none' }), hiddenDay)}
                    >
                      <Label1 className='mobile:block hidden font-bold tracking-normal'>
                        {formatTime(time)}
                      </Label1>
                      {labels.noSlots}
                    </div>
                  );
                }

                const countText = labels.slots(slot.available);

                return (
                  <div key={index} role='gridcell' className={cn('flex', hiddenDay)}>
                    <WeeklySlot
                      day={index}
                      row={row}
                      date={day.date}
                      slot={slot}
                      name={`${dayText(day.date)}, ${formatTime(time)}, ${countText}`}
                      timeText={formatTime(time)}
                      countText={countText}
                      selected={isSameDay(day.date, value?.date) && value?.time === time}
                      limited={slot.available <= limitedAt}
                      tabbable={tabStop?.day === index && tabStop.row === row}
                      onSelect={setValue}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className='mobile:mt-0 mobile:grid mobile:grid-cols-3 mobile:gap-4 mobile:border-t mobile:border-b-0 mobile:py-4 mt-6 flex flex-wrap justify-end gap-6 border-b border-neutral-200 pb-5'>
        <LegendItem swatch='border border-neutral-300'>{labels.available}</LegendItem>
        <LegendItem swatch='border border-primary bg-primary'>{labels.selected}</LegendItem>
        <LegendItem swatch='bg-neutral-subtle'>{labels.noSlots}</LegendItem>
        <LegendItem swatch='border border-warning'>{labels.limited}</LegendItem>
        <LegendItem swatch='bg-warning-50 border border-warning-border'>
          {labels.holiday}
        </LegendItem>
        <LegendItem swatch='bg-neutral-subtle'>{labels.weeklyOff}</LegendItem>
      </div>

      <TimeSlotFooter
        labels={labels}
        value={value}
        onConfirm={onConfirm}
        onCancel={onCancel}
        className='mobile:grid mobile:grid-cols-2 mobile:gap-3 mobile:[&>button]:min-w-0 flex justify-end gap-2 pt-4 [&>button]:min-w-35'
      />
    </div>
  );
}

const DATE_VARIANTS = cva(
  'focus-visible:shadow-focus-ring relative mx-auto flex h-10 w-full max-w-10 items-center justify-center rounded-[0.25rem] text-sm/5 transition-colors focus-visible:outline-hidden motion-reduce:transition-none',
  {
    variants: {
      state: {
        free: 'text-neutral hover:bg-neutral-subtle cursor-pointer',
        selected: 'bg-primary text-primary-foreground cursor-pointer',
        none: 'bg-neutral-subtle cursor-not-allowed text-neutral-600',
        holiday: 'bg-warning-50 text-warning-text cursor-not-allowed font-medium',
        'weekly-off': 'cursor-not-allowed bg-neutral-100 text-neutral-600',
      },
      today: {
        true: "font-bold after:absolute after:bottom-1.5 after:size-1 after:rounded-full after:bg-current after:content-['']",
        false: '',
      },
    },
    compoundVariants: [{ state: 'free', today: true, className: 'text-primary' }],
  },
);

interface ICompactDateProps {
  date: Date;
  name: string;
  state: 'free' | 'selected' | 'none' | TTimeSlotClosure;
  isToday: boolean;
  tabbable: boolean;
  onPick: (date: Date) => void;
}

/** A day in the compact calendar. Unavailable days stay focusable so their reason can be read. */
function CompactDate({ date, name, state, isToday, tabbable, onPick }: ICompactDateProps) {
  const isOpen = state === 'free' || state === 'selected';
  const handleClick = () => {
    if (isOpen) onPick(date);
  };

  return (
    <button
      type='button'
      data-date={date.getDate()}
      aria-label={name}
      aria-pressed={isOpen ? state === 'selected' : undefined}
      aria-disabled={!isOpen || undefined}
      aria-current={isToday ? 'date' : undefined}
      tabIndex={tabbable ? 0 : -1}
      onClick={handleClick}
      className={DATE_VARIANTS({ state, today: isToday })}
    >
      {date.getDate()}
    </button>
  );
}

interface ICompactTimeProps {
  slot: ITimeSlot;
  timeText: string;
  countText: string;
  selected: boolean;
  limited: boolean;
  onPick: (time: string) => void;
}

/** A time in the compact list, with its count badge. */
function CompactTime({ slot, timeText, countText, selected, limited, onPick }: ICompactTimeProps) {
  const isFull = slot.available <= 0;
  const handleClick = () => onPick(slot.time);

  return (
    <button
      type='button'
      aria-label={`${timeText}, ${countText}`}
      aria-pressed={selected}
      disabled={isFull}
      onClick={handleClick}
      className={cn(
        'focus-visible:shadow-focus-ring flex items-center justify-between gap-2 rounded-[0.25rem] p-2 text-sm/5 transition-colors focus-visible:outline-hidden motion-reduce:transition-none',
        isFull
          ? 'text-neutral/25 cursor-not-allowed'
          : 'text-neutral hover:bg-neutral-subtle cursor-pointer',
        selected && 'bg-primary-100 text-primary hover:bg-primary-100',
      )}
    >
      {timeText}
      <Label3
        className={cn(
          'flex h-5.5 min-w-5.5 items-center justify-center rounded-full px-1 leading-3.5 tracking-normal [&>svg]:size-3.5',
          isFull
            ? 'bg-neutral-subtle'
            : selected
              ? 'bg-primary text-primary-foreground'
              : limited
                ? 'bg-warning text-warning-foreground'
                : 'bg-success text-success-foreground',
        )}
      >
        {selected ? <Check aria-hidden /> : slot.available}
      </Label3>
    </button>
  );
}

interface ITimeSlotCompactProps extends ITimeSlotBaseProps {
  /** Month to show first. Defaults to the chosen date, else the first day on offer. */
  defaultMonth?: Date;
  /** Called with the first of the month when it changes, to load more `days`. */
  onMonthChange?: (month: Date) => void;
  /** First day of the week, 0 for Sunday. */
  weekStartsOn?: number;
}

/**
 * A month calendar beside the times of the chosen day (UX4G 3.4 Time Slot,
 * compact). Days that are not in `days` have no slots. Name it with `aria-label`.
 */
function TimeSlotCompact({
  className,
  days,
  value: valueProp,
  defaultValue,
  onValueChange,
  onConfirm,
  onCancel,
  limitedAt = DEFAULT_LIMITED_AT,
  locale = DEFAULT_LOCALE,
  formatTime = formatSlotTime,
  labels: labelsProp,
  today: todayProp,
  defaultMonth,
  onMonthChange,
  weekStartsOn = 1,
  'aria-label': ariaLabel = 'Appointment times',
  ...props
}: ITimeSlotCompactProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [value, setValue] = useSlotValue({ value: valueProp, defaultValue, onValueChange });
  const [today] = useState(() => todayProp ?? new Date());
  const [pickedDate, setPickedDate] = useState<Date | null>(value?.date ?? null);
  const [focusedDate, setFocusedDate] = useState(
    () => value?.date ?? defaultMonth ?? days[0]?.date ?? today,
  );
  const calendarRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<'date' | 'times' | null>(null);

  const month = addMonths(focusedDate, 0);
  const lastDate = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leading = (month.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: lastDate }, (_, index) => addDays(month, index)),
  ];
  const weeks = Array.from({ length: Math.ceil(cells.length / DAYS_IN_WEEK) }, (_, index) =>
    cells.slice(index * DAYS_IN_WEEK, (index + 1) * DAYS_IN_WEEK),
  );
  const weekdays = Array.from(
    { length: DAYS_IN_WEEK },
    (_, index) =>
      // 4 January 2026 is a Sunday.
      new Date(2026, 0, 4 + weekStartsOn + index),
  );

  // Run after every render: the target may only exist, or be visible, once React has drawn it.
  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target === 'times') headingRef.current?.focus();
    if (target === 'date') {
      calendarRef.current
        ?.querySelector<HTMLElement>(`[data-date="${focusedDate.getDate()}"]`)
        ?.focus();
    }
  });

  const dayFor = (date: Date) => days.find(day => isSameDay(day.date, date));
  const hasFreeSlot = (day?: ITimeSlotDay) =>
    !!day && !day.closed && !!day.slots?.some(slot => slot.available > 0);

  const moveTo = (date: Date) => {
    setFocusedDate(date);
    if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) {
      onMonthChange?.(addMonths(date, 0));
    }
  };
  /** Same day in another month, or that month's last day. */
  const shiftMonth = (amount: number) => {
    const target = addMonths(focusedDate, amount);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();

    return addDays(target, Math.min(focusedDate.getDate(), last) - 1);
  };

  const handlePick = (date: Date) => {
    setFocusedDate(date);
    setPickedDate(date);
    if (value && !isSameDay(value.date, date)) setValue(null);
    // On small screens the times replace the calendar, so focus has to follow them.
    if (window.matchMedia?.(MOBILE_QUERY).matches) pendingFocus.current = 'times';
  };
  const handleBack = () => {
    pendingFocus.current = 'date';
    setPickedDate(null);
    if (value) setValue(null);
  };
  const handlePickTime = (time: string) => {
    if (pickedDate) setValue({ date: pickedDate, time });
  };
  const handlePreviousMonth = () => moveTo(shiftMonth(-1));
  const handleNextMonth = () => moveTo(shiftMonth(1));

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const weekday = (focusedDate.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
    const targets: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focusedDate, -1),
      ArrowRight: () => addDays(focusedDate, 1),
      ArrowUp: () => addDays(focusedDate, -DAYS_IN_WEEK),
      ArrowDown: () => addDays(focusedDate, DAYS_IN_WEEK),
      Home: () => addDays(focusedDate, -weekday),
      End: () => addDays(focusedDate, DAYS_IN_WEEK - 1 - weekday),
      PageUp: () => shiftMonth(-1),
      PageDown: () => shiftMonth(1),
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    pendingFocus.current = 'date';
    moveTo(target());
  };

  const describe = (date: Date) => {
    const day = dayFor(date);
    const text = formatDate(date, locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    if (day?.closed) {
      const closure = day.closed === 'holiday' ? labels.holiday : labels.weeklyOff;

      return [text, closure, day.closedReason].filter(Boolean).join(', ');
    }

    return hasFreeSlot(day) ? text : `${text}, ${labels.noSlots}`;
  };

  const pickedSlots = pickedDate ? (dayFor(pickedDate)?.slots ?? []) : [];

  return (
    <div
      role='group'
      aria-label={ariaLabel}
      data-slot='time-slot-compact'
      className={cn(
        'bg-neutral-0 shadow-l2 flex w-full max-w-[53.75rem] overflow-hidden rounded-[0.75rem] border border-neutral-200',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'mobile:border-e-0 flex min-w-0 flex-1 flex-col border-e border-neutral-200',
          pickedDate && 'mobile:hidden',
        )}
      >
        <div className='mobile:px-3 flex items-center justify-between border-b border-neutral-200 p-4'>
          <Button
            type='button'
            iconButton
            size='s'
            variant='text'
            color='neutral'
            aria-label={labels.previousMonth}
            onClick={handlePreviousMonth}
          >
            <ArrowLeft aria-hidden className='rtl:rotate-180' />
          </Button>
          <div aria-live='polite'>
            <Label1 className='text-primary text-lg/6 tracking-normal'>
              {formatDate(month, locale, { month: 'long', year: 'numeric' })}
            </Label1>
          </div>
          <Button
            type='button'
            iconButton
            size='s'
            variant='text'
            color='neutral'
            aria-label={labels.nextMonth}
            onClick={handleNextMonth}
          >
            <ArrowRight aria-hidden className='rtl:rotate-180' />
          </Button>
        </div>

        <div
          ref={calendarRef}
          role='grid'
          aria-label={formatDate(month, locale, { month: 'long', year: 'numeric' })}
          onKeyDown={handleKeyDown}
          className='mobile:px-3 mb-5 flex flex-col gap-2 p-4 text-center'
        >
          <div role='row' className='mobile:gap-x-0.5 grid grid-cols-7 gap-2 pb-4'>
            {weekdays.map(date => (
              <div key={date.getDay()} role='columnheader'>
                <Label1 className='mobile:text-xs leading-4.5 font-bold tracking-normal text-neutral-700'>
                  {formatDate(date, locale, { weekday: 'short' })}
                </Label1>
              </div>
            ))}
          </div>
          {weeks.map((week, index) => (
            <div key={index} role='row' className='mobile:gap-x-0.5 grid grid-cols-7 gap-2'>
              {week.map((date, column) => {
                if (!date) return <div key={column} role='gridcell' />;
                const day = dayFor(date);

                return (
                  <div key={column} role='gridcell'>
                    <CompactDate
                      date={date}
                      name={describe(date)}
                      state={
                        day?.closed ??
                        (!hasFreeSlot(day)
                          ? 'none'
                          : isSameDay(date, pickedDate)
                            ? 'selected'
                            : 'free')
                      }
                      isToday={isSameDay(date, today)}
                      tabbable={isSameDay(date, focusedDate)}
                      onPick={handlePick}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className='mobile:px-3 mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 p-4'>
          <LegendItem swatch='bg-neutral-subtle'>{labels.noSlots}</LegendItem>
          <LegendItem swatch='bg-warning-50 border border-warning-border'>
            {labels.holiday}
          </LegendItem>
          <LegendItem swatch='border border-neutral-300 bg-neutral-100'>
            {labels.weeklyOff}
          </LegendItem>
        </div>
      </div>

      <div className={cn('flex min-w-0 flex-1 flex-col', !pickedDate && 'mobile:hidden')}>
        <div className='flex items-center gap-2 p-4'>
          {pickedDate && (
            <Button
              type='button'
              iconButton
              size='s'
              variant='text'
              color='neutral'
              aria-label={labels.back}
              className='mobile:inline-flex hidden'
              onClick={handleBack}
            >
              <ArrowLeft aria-hidden className='rtl:rotate-180' />
            </Button>
          )}
          <div
            ref={headingRef}
            tabIndex={-1}
            aria-live='polite'
            className='focus-visible:shadow-focus-ring flex-1 rounded-[0.25rem] text-center focus-visible:outline-hidden'
          >
            <Label1
              className={cn(
                'text-lg/6 tracking-normal',
                pickedDate ? 'text-primary' : 'text-neutral-600',
              )}
            >
              {pickedDate
                ? formatDate(pickedDate, locale, { day: 'numeric', month: 'long', year: 'numeric' })
                : labels.pickDate}
            </Label1>
          </div>
        </div>

        <div className='mobile:grid-cols-1 mobile:px-3 grid max-h-[25rem] flex-1 grid-cols-2 content-start gap-3 overflow-y-auto p-4'>
          {pickedSlots.map(slot => (
            <CompactTime
              key={slot.time}
              slot={slot}
              timeText={formatTime(slot.time)}
              countText={slot.available > 0 ? labels.slots(slot.available) : labels.noSlots}
              selected={value?.time === slot.time && isSameDay(value.date, pickedDate)}
              limited={slot.available <= limitedAt}
              onPick={handlePickTime}
            />
          ))}
        </div>

        <TimeSlotFooter
          labels={labels}
          value={value}
          onConfirm={onConfirm}
          onCancel={onCancel}
          className='mobile:px-3 flex justify-between gap-2 border-t border-neutral-200 p-4'
        />
      </div>
    </div>
  );
}

export type { ITimeSlot, ITimeSlotDay, ITimeSlotLabels, ITimeSlotValue, TTimeSlotClosure };

export { formatSlotTime, TimeSlotCompact, TimeSlotWeekly };
