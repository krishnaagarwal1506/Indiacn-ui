import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Info } from 'lucide-react';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Label } from '@/components/ui/label';
import {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderInputs,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

beforeAll(() => {
  /* Radix Slider measures its thumbs with ResizeObserver, which jsdom lacks. */
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

/** Formats a value as rupees, for the thumb name test. */
const formatRupees = (value: number) => `₹${value}`;

/** Slider whose value lives in the parent, for the controlled test. */
function ControlledSlider({ onChange }: { onChange: (value: number[]) => void }) {
  const [value, setValue] = useState([30]);
  const handleValueChange = (next: number[]) => {
    setValue(next);
    onChange(next);
  };
  return (
    <>
      <Slider value={value} onValueChange={handleValueChange} step={10} />
      <output>{value.join(',')}</output>
    </>
  );
}

/** Range field with inputs, value badges, steps and a description. */
function RangeField(props: { onValueChange?: (value: number[]) => void; disabled?: boolean }) {
  return (
    <SliderField defaultValue={[20, 60]} step={10} {...props}>
      <SliderHeader>
        <SliderLabel required icon={<Info />}>
          Age range
        </SliderLabel>
      </SliderHeader>
      <SliderValue data-testid='value' />
      <SliderInputs />
      <Slider showSteps />
      <SliderDescription>Pick a minimum and maximum.</SliderDescription>
    </SliderField>
  );
}

describe('Slider', () => {
  it('changes the value with Arrow, Home, End and PageUp/PageDown keys', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Slider defaultValue={[50]} step={5} onValueChange={onValueChange} />);
    const thumb = screen.getByRole('slider');

    thumb.focus();
    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '55');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(thumb).toHaveAttribute('aria-valuenow', '45');
    await user.keyboard('{ArrowUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    await user.keyboard('{PageUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    await user.keyboard('{PageDown}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    await user.keyboard('{End}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    await user.keyboard('{Home}');
    expect(thumb).toHaveAttribute('aria-valuenow', '0');
    expect(onValueChange).toHaveBeenLastCalledWith([0]);
  });

  it('works uncontrolled and speaks the formatted value as aria-valuetext', async () => {
    const user = userEvent.setup();
    render(<Slider aria-label='Income' defaultValue={[40]} formatValue={formatRupees} />);
    const thumb = screen.getByRole('slider', { name: 'Income' });

    expect(thumb).toHaveAttribute('aria-valuetext', '₹40');
    thumb.focus();
    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAccessibleName('Income');
    expect(thumb).toHaveAttribute('aria-valuenow', '41');
    expect(thumb).toHaveAttribute('aria-valuetext', '₹41');
  });

  it('puts aria-label and aria-labelledby on the thumbs, not the root', () => {
    const { container } = render(
      <>
        <Label id='age-label'>Age</Label>
        <Slider aria-labelledby='age-label' defaultValue={[25, 75]} />
        <Slider aria-label='Volume' defaultValue={[30]} />
      </>,
    );
    const [min, max, volume] = screen.getAllByRole('slider');

    expect(min).toHaveAccessibleName('Age Minimum');
    expect(max).toHaveAccessibleName('Age Maximum');
    expect(volume).toHaveAccessibleName('Volume');
    expect(container.querySelector('[dir][aria-label], [dir][aria-labelledby]')).toBeNull();
  });

  it('falls back to the value as the name when the slider is not named', () => {
    render(<Slider defaultValue={[40]} />);

    expect(screen.getByRole('slider')).toHaveAccessibleName('40%');
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSlider onChange={onChange} />);

    screen.getByRole('slider').focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith([40]);
    expect(screen.getByRole('status')).toHaveTextContent('40');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '40');
  });

  it('stays on the controlled value when the parent does not update it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Slider value={[30]} onValueChange={onValueChange} />);

    screen.getByRole('slider').focus();
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenCalledWith([31]);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '30');
  });

  it('renders a thumb per value for a range', () => {
    render(<Slider defaultValue={[25, 75]} />);
    const thumbs = screen.getAllByRole('slider');

    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveAttribute('aria-valuenow', '25');
    expect(thumbs[1]).toHaveAttribute('aria-valuenow', '75');
  });

  it.each([
    { size: 's', thumb: '[--slider-thumb:1rem]', track: '[--slider-track:0.25rem]' },
    { size: 'm', thumb: '[--slider-thumb:1.25rem]', track: '[--slider-track:0.375rem]' },
  ] as const)('applies the $size size', ({ size, thumb, track }) => {
    const { container } = render(<Slider size={size} defaultValue={[50]} />);
    const wrapper = container.firstElementChild;

    expect(wrapper).toHaveClass(thumb, track);
  });

  it('keeps the small thumb and track below 768px and narrows the medium track', () => {
    const { container, rerender } = render(<Slider size='s' defaultValue={[50]} />);
    expect(container.firstElementChild?.className).not.toContain('mobile:');

    rerender(<Slider size='m' defaultValue={[50]} />);
    expect(container.firstElementChild).toHaveClass('mobile:[--slider-track:0.25rem]');
  });

  it('gives the thumb the shared focus ring, kept in forced-colors mode', () => {
    render(<Slider defaultValue={[50]} />);
    const thumb = screen.getByRole('slider');

    expect(thumb).toHaveClass(
      'focus-visible:border-primary',
      'focus-visible:shadow-focus-ring',
      'focus-visible:outline-hidden',
    );
    expect(thumb.className).not.toContain('outline-none');
  });

  it('prints step labels without floating-point noise', () => {
    const { container } = render(
      <Slider aria-label='Ratio' defaultValue={[0.3]} min={0} max={1} step={0.1} showSteps />,
    );
    const labels = [...container.querySelectorAll('.group')].map(mark => mark.textContent);

    expect(labels).toEqual([
      '0',
      '0.1',
      '0.2',
      '0.3',
      '0.4',
      '0.5',
      '0.6',
      '0.7',
      '0.8',
      '0.9',
      '1',
    ]);
    expect(container.querySelectorAll('[data-active]')).toHaveLength(4);
  });

  it('renders step marks that turn primary up to the value', () => {
    const { container } = render(<Slider defaultValue={[30]} step={10} showSteps />);
    const marks = container.querySelectorAll('[data-active], .group');

    expect(marks).toHaveLength(11);
    const active = [...marks].filter(mark => mark.hasAttribute('data-active'));
    expect(active.map(mark => mark.textContent)).toEqual(['0', '10', '20', '30']);
    expect(marks[0].parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not render step marks by default', () => {
    const { container } = render(<Slider defaultValue={[30]} step={10} />);

    expect(container.querySelectorAll('.group')).toHaveLength(0);
  });

  it('is disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Slider defaultValue={[50]} disabled onValueChange={onValueChange} />);
    const thumb = screen.getByRole('slider');

    expect(thumb).toHaveAttribute('data-disabled');
    thumb.focus();
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).not.toHaveBeenCalled();
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Slider defaultValue={[25, 75]} showLabels showSteps step={25} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('SliderField', () => {
  it('names thumbs with the label and describes them with the description', () => {
    render(<RangeField />);
    const [minThumb, maxThumb] = screen.getAllByRole('slider');

    expect(minThumb).toHaveAccessibleName('Age range Minimum');
    expect(maxThumb).toHaveAccessibleName('Age range Maximum');
    expect(minThumb).toHaveAttribute('aria-valuetext', '20%');
    expect(maxThumb).toHaveAttribute('aria-valuetext', '60%');
    expect(minThumb).toHaveAccessibleDescription('Pick a minimum and maximum.');
    expect(maxThumb).toHaveAccessibleDescription('Pick a minimum and maximum.');
  });

  it('hides the required marker and the label icon from assistive technology', () => {
    render(<RangeField />);
    const label = screen.getByText('Age range');

    expect(label.querySelector('.text-error-icon')).toHaveAttribute('aria-hidden', 'true');
    expect(label.querySelector('svg')?.parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows a range as minimum and maximum badges at the ends of a row', () => {
    render(<RangeField />);
    const value = screen.getByTestId('value');

    expect(value).toHaveClass('flex', 'w-full', 'justify-between');
    expect([...value.children].map(child => child.textContent)).toEqual(['20%', '60%']);
  });

  it('labels the min and max inputs with the field label and describes them', () => {
    render(<RangeField />);
    const min = screen.getByRole('textbox', { name: 'Age range Minimum value' });
    const max = screen.getByRole('textbox', { name: 'Age range Maximum value' });

    expect(min).toHaveValue('20');
    expect(max).toHaveValue('60');
    expect(min).toHaveAccessibleDescription('Pick a minimum and maximum.');
  });

  it('snaps a typed value to the step', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const min = screen.getByRole('textbox', { name: /Minimum value/ });

    await user.clear(min);
    await user.type(min, '37{Enter}');
    expect(min).toHaveValue('40');
    expect(screen.getAllByRole('slider')[0]).toHaveAttribute('aria-valuenow', '40');
  });

  it('accepts a minus sign and a decimal point when the bounds and step need them', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SliderField
        defaultValue={[0]}
        min={-5}
        max={5}
        step={0.5}
        formatValue={String}
        onValueChange={onValueChange}
      >
        <SliderLabel>Offset</SliderLabel>
        <SliderInputs />
        <Slider />
      </SliderField>,
    );
    const input = screen.getByRole('textbox', { name: 'Offset Value' });

    expect(input).toHaveAttribute('inputmode', 'decimal');
    await user.clear(input);
    await user.type(input, '-2.5-.{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith([-2.5]);
    expect(input).toHaveValue('-2.5');
  });

  it('keeps a minus sign out when the bounds do not go below zero', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const max = screen.getByRole('textbox', { name: /Maximum value/ });

    expect(max).toHaveAttribute('inputmode', 'numeric');
    await user.clear(max);
    await user.type(max, '-8.0');
    expect(max).toHaveValue('80');
  });

  it('keeps the value badge and inputs in step with the thumbs', async () => {
    const user = userEvent.setup();
    render(<RangeField />);

    screen.getAllByRole('slider')[1].focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('textbox', { name: /Maximum value/ })).toHaveValue('70');
    expect(screen.getByTestId('value')).toHaveTextContent('20%70%');
  });

  it('commits a typed value on Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RangeField onValueChange={onValueChange} />);
    const min = screen.getByRole('textbox', { name: /Minimum value/ });

    await user.clear(min);
    await user.type(min, '40');
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith([40, 60]);
    expect(screen.getAllByRole('slider')[0]).toHaveAttribute('aria-valuenow', '40');
    expect(min).not.toHaveFocus();
  });

  it('commits a typed value on blur', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const max = screen.getByRole('textbox', { name: /Maximum value/ });

    await user.clear(max);
    await user.type(max, '90');
    await user.tab();
    expect(screen.getAllByRole('slider')[1]).toHaveAttribute('aria-valuenow', '90');
  });

  it('accepts digits only', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const max = screen.getByRole('textbox', { name: /Maximum value/ });

    await user.clear(max);
    await user.type(max, '8a0%');
    expect(max).toHaveValue('80');
  });

  it('clamps a typed value to the bounds and stops range thumbs crossing', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const min = screen.getByRole('textbox', { name: /Minimum value/ });
    const max = screen.getByRole('textbox', { name: /Maximum value/ });

    await user.clear(max);
    await user.type(max, '500{Enter}');
    expect(max).toHaveValue('100');

    await user.clear(min);
    await user.type(min, '150{Enter}');
    expect(min).toHaveValue('100');
    expect(screen.getAllByRole('slider')[0]).toHaveAttribute('aria-valuenow', '100');

    await user.clear(max);
    await user.type(max, '10{Enter}');
    expect(max).toHaveValue('100');
  });

  it('keeps the previous value when the input is emptied', async () => {
    const user = userEvent.setup();
    render(<RangeField />);
    const min = screen.getByRole('textbox', { name: /Minimum value/ });

    await user.clear(min);
    fireEvent.blur(min);
    expect(min).toHaveValue('20');
  });

  it('renders one "Value" input for a single slider', async () => {
    const user = userEvent.setup();
    render(
      <SliderField defaultValue={[30]}>
        <SliderHeader>
          <SliderLabel>Volume</SliderLabel>
          <SliderInputs />
        </SliderHeader>
        <Slider />
      </SliderField>,
    );
    const input = screen.getByRole('textbox', { name: 'Volume Value' });

    await user.clear(input);
    await user.type(input, '75{Enter}');
    expect(screen.getByRole('slider')).toHaveAccessibleName('Volume');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '75%');
  });

  it('renders step marks that turn primary inside the range', () => {
    const { container } = render(<RangeField />);
    const active = [...container.querySelectorAll('[data-active]')].map(mark => mark.textContent);

    expect(active).toEqual(['20', '30', '40', '50', '60']);
  });

  it('passes its size to the slider and text', () => {
    const { container } = render(
      <SliderField size='m' defaultValue={[50]}>
        <SliderHeader>
          <SliderLabel>Volume</SliderLabel>
          <SliderValue />
        </SliderHeader>
        <Slider size='s' />
        <SliderDescription>Help</SliderDescription>
      </SliderField>,
    );

    expect(screen.getByText('Volume')).toHaveClass('text-sm', 'leading-[18px]');
    expect(screen.getByText('50%').parentElement).toHaveClass('text-sm', 'leading-5');
    expect(screen.getByText('Help')).toHaveClass('text-sm', 'leading-5');
    expect(container.querySelector('.\\[--slider-thumb\\:1\\.25rem\\]')).toBeInTheDocument();
  });

  it('disables the thumbs and inputs', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RangeField disabled onValueChange={onValueChange} />);

    for (const thumb of screen.getAllByRole('slider')) {
      expect(thumb).toHaveAttribute('data-disabled');
    }
    expect(screen.getByRole('textbox', { name: /Minimum value/ })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: /Maximum value/ })).toBeDisabled();
    screen.getAllByRole('slider')[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('throws when a field part is used outside a SliderField', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<SliderValue />)).toThrow('SliderValue must be used inside a SliderField');
    spy.mockRestore();
  });

  it('has no axe violations', async () => {
    const { container } = render(<RangeField />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
