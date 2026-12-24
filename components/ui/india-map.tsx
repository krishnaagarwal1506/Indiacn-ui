'use client';

import {
  ComponentProps,
  KeyboardEvent,
  MouseEvent,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Label2, Label3 } from '@/components/ui/typography';
import { INDIA_MAP_VIEW_BOX, INDIA_STATES } from '@/lib/india-map-data';
import { cn } from '@/lib/utils';

import type { IIndiaState, TIndiaStateCode } from '@/lib/india-map-data';

/*
 * UX4G lists a Map of India but publishes no 3.4 spec for it, so this is our own design: a
 * choropleth on the primary scale. That scale flips in dark mode, so a higher value always
 * stands out more from the page. Colour is never the only way to read a value: the line under
 * the map names the region in focus, and a table holds every value.
 */

const FILLS = [
  'fill-primary-100',
  'fill-primary-200',
  'fill-primary-300',
  'fill-primary-500',
  'fill-primary-700',
];
const SWATCHES = [
  'bg-primary-100',
  'bg-primary-200',
  'bg-primary-300',
  'bg-primary-500',
  'bg-primary-700',
];
const NO_DATA_FILL = 'fill-neutral-200';
const MARKER_RADIUS = 7;

/** Indian digit grouping, as in 1,50,000. */
const DEFAULT_FORMAT = (value: number) => value.toLocaleString('en-IN');

type TIndiaMapData = Partial<Record<TIndiaStateCode, number>>;

interface IIndiaMapProps extends Omit<ComponentProps<'figure'>, 'onSelect'> {
  /** Value per state code. Regions left out show as "No data". */
  data: TIndiaMapData;
  /** What the values are, for example "Applications received". Names the map and the table. */
  label: string;
  /** Turns the regions into buttons. */
  onSelect?: (code: TIndiaStateCode) => void;
  /** The chosen region, with `onSelect`. */
  selected?: TIndiaStateCode | null;
  formatValue?: (value: number) => string;
  /** Four rising cut-offs between the five colours. By default the range is split evenly. */
  thresholds?: [number, number, number, number];
  noDataLabel?: string;
  /** Hides the credit line. The map data's licence then needs the credit elsewhere on the page. */
  hideCredit?: boolean;
}

/** Splits the range of the values into five equal steps. */
function evenThresholds(values: number[]) {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const step = (Math.max(...values) - min) / FILLS.length;
  return step === 0 ? [] : [1, 2, 3, 4].map(n => min + step * n);
}

/** The five colour steps as text: "Up to 10", "10 to 20", "Over 40". */
function legendLabels(cuts: number[], format: (value: number) => string) {
  return [
    `Up to ${format(cuts[0])}`,
    ...cuts.slice(1).map((cut, i) => `${format(cuts[i])} to ${format(cut)}`),
    `Over ${format(cuts[cuts.length - 1])}`,
  ];
}

/** Map of India's states and union territories, coloured by value. */
function IndiaMap({
  className,
  data,
  label,
  onSelect,
  selected = null,
  formatValue = DEFAULT_FORMAT,
  thresholds,
  noDataLabel = 'No data',
  hideCredit = false,
  ...props
}: IIndiaMapProps) {
  const labelId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<TIndiaStateCode | null>(null);
  const [tabStop, setTabStop] = useState<TIndiaStateCode>(INDIA_STATES[0].code);

  const cuts = useMemo(() => thresholds ?? evenThresholds(Object.values(data)), [thresholds, data]);
  const describe = ({ code, name }: IIndiaState) => {
    const value = data[code];
    return `${name}: ${value === undefined ? noDataLabel : formatValue(value)}`;
  };
  const fillFor = (code: TIndiaStateCode) => {
    const value = data[code];
    if (value === undefined) return NO_DATA_FILL;
    // One value everywhere leaves nothing to compare, so all regions take the middle step.
    if (cuts.length === 0) return FILLS[2];
    return FILLS[cuts.filter(cut => value > cut).length];
  };

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<SVGGElement>) => {
      const code = event.currentTarget.dataset.code as TIndiaStateCode;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect?.(code);
        return;
      }
      const index = INDIA_STATES.findIndex(state => state.code === code);
      const last = INDIA_STATES.length - 1;
      const next = {
        ArrowRight: index === last ? 0 : index + 1,
        ArrowDown: index === last ? 0 : index + 1,
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowUp: index === 0 ? last : index - 1,
        Home: 0,
        End: last,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      svgRef.current
        ?.querySelector<SVGGElement>(`[data-code="${INDIA_STATES[next].code}"]`)
        ?.focus();
    },
    [onSelect],
  );
  const handleClick = useCallback(
    (event: MouseEvent<SVGGElement>) =>
      onSelect?.(event.currentTarget.dataset.code as TIndiaStateCode),
    [onSelect],
  );
  const handleFocus = useCallback((code: TIndiaStateCode) => {
    setActive(code);
    setTabStop(code);
  }, []);
  const clearActive = useCallback(() => setActive(null), []);

  const shown = INDIA_STATES.find(({ code }) => code === (active ?? selected));
  const isEmpty = Object.keys(data).length === 0;
  const hasGaps = INDIA_STATES.some(({ code }) => data[code] === undefined);
  // SVG paints in order, so the outlined regions go last or their neighbours cover the outline.
  const marked = new Set([selected, active]);
  const outlines = INDIA_STATES.filter(({ code }) => marked.has(code));

  return (
    <figure className={cn('m-0 flex w-full flex-col gap-4', className)} {...props}>
      <figcaption id={labelId}>
        <Label2 className='text-neutral text-sm font-semibold'>{label}</Label2>
      </figcaption>
      <svg
        ref={svgRef}
        viewBox={INDIA_MAP_VIEW_BOX}
        role={onSelect ? 'group' : 'img'}
        aria-labelledby={labelId}
        onPointerLeave={clearActive}
        className='mx-auto block h-auto w-full max-w-xl'
      >
        {INDIA_STATES.map(state => {
          const { code, path, marker } = state;
          return (
            <g
              key={code}
              data-code={code}
              className={cn(
                'stroke-neutral-0 outline-hidden',
                fillFor(code),
                onSelect && 'cursor-pointer',
              )}
              strokeWidth={0.8}
              strokeLinejoin='round'
              onPointerEnter={setActive.bind(null, code)}
              {...(onSelect && {
                role: 'button',
                tabIndex: code === tabStop ? 0 : -1,
                'aria-label': describe(state),
                'aria-pressed': code === selected,
                onClick: handleClick,
                onKeyDown: handleKeyDown,
                onFocus: handleFocus.bind(null, code),
                onBlur: clearActive,
              })}
            >
              <path d={path} />
              {marker && <circle cx={marker.x} cy={marker.y} r={MARKER_RADIUS} />}
            </g>
          );
        })}
        {outlines.map(({ code, path, marker }) => (
          <g
            key={code}
            aria-hidden
            className='stroke-neutral pointer-events-none fill-none'
            strokeWidth={code === active ? 2.5 : 1.75}
            strokeLinejoin='round'
          >
            {marker ? <circle cx={marker.x} cy={marker.y} r={MARKER_RADIUS} /> : <path d={path} />}
          </g>
        ))}
      </svg>
      {/* For sighted readers: buttons already carry this text, and the table has every value. */}
      <div aria-hidden className='min-h-5 text-center'>
        <Label2 className='text-neutral text-sm'>
          {shown ? describe(shown) : 'Point to a state to see its value'}
        </Label2>
      </div>
      {!isEmpty && (
        <ul
          aria-label='Legend'
          className='m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-2 p-0'
        >
          {cuts.length > 0 &&
            legendLabels(cuts, formatValue).map((text, i) => (
              <LegendItem key={SWATCHES[i]} swatch={SWATCHES[i]} text={text} />
            ))}
          {hasGaps && <LegendItem swatch='bg-neutral-200' text={noDataLabel} />}
        </ul>
      )}
      {!hideCredit && (
        <Label3 className='text-center text-neutral-700'>
          Map:{' '}
          <a
            href='https://github.com/datameet/maps'
            className='focus-visible:shadow-focus-ring rounded-sm underline focus-visible:outline-hidden'
          >
            DataMeet
          </a>
          , CC BY 4.0, simplified
        </Label3>
      )}
      <div className='sr-only'>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope='col'>State or union territory</th>
              <th scope='col'>Value</th>
            </tr>
          </thead>
          <tbody>
            {INDIA_STATES.map(({ code, name }) => {
              const value = data[code];
              return (
                <tr key={code}>
                  <th scope='row'>{name}</th>
                  <td>{value === undefined ? noDataLabel : formatValue(value)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/** One colour of the legend. */
function LegendItem({ swatch, text }: { swatch: string; text: string }) {
  return (
    <li className='flex items-center gap-2'>
      <div aria-hidden className={cn('size-3.5 rounded-sm border border-neutral-400', swatch)} />
      <Label3 className='text-neutral-700'>{text}</Label3>
    </li>
  );
}

export type { IIndiaMapProps, TIndiaMapData };
export { IndiaMap };
