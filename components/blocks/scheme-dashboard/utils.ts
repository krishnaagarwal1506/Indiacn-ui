import type { IStateEnrolment } from '@/components/blocks/scheme-dashboard/types';

/** A state below this share of its target needs attention. */
const LOW_PROGRESS = 50;

const NUMBER = new Intl.NumberFormat('en-IN');

/** `1234567` as `12,34,567`. */
const formatCount = (value: number) => NUMBER.format(value);

/** `62` as `62%`. */
const formatPercent = (value: number) => `${value}%`;

/** Enrolled as a whole percentage of the target. */
function percentOf({ enrolled, target }: Pick<IStateEnrolment, 'enrolled' | 'target'>) {
  return target > 0 ? Math.round((enrolled / target) * 100) : 0;
}

/** All the states together. */
function sumStates(states: IStateEnrolment[]) {
  return states.reduce(
    (total, { enrolled, target }) => ({
      enrolled: total.enrolled + enrolled,
      target: total.target + target,
    }),
    { enrolled: 0, target: 0 },
  );
}

export { formatCount, formatPercent, LOW_PROGRESS, percentOf, sumStates };
