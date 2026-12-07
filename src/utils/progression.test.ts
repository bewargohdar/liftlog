import { describe, expect, it } from 'vitest';
import { deloadWeight, evaluate, roundKg } from './progression';
import type { SetLog } from '../types';

const cfg = { sets: 3, minReps: 8, maxReps: 10, increment: 2.5 };
const log = (...sets: [number, number][]) => ({ sets: sets.map(([weight, reps]): SetLog => ({ weight, reps, done: true })) });

describe('double progression', () => {
  it('has no target without history', () => {
    expect(evaluate([], cfg)).toEqual({ kind: 'first' });
  });

  it('increases weight when every set reaches maxReps', () => {
    expect(evaluate([log([30, 10], [30, 10], [30, 10])], cfg)).toEqual({ kind: 'increase', from: 30, weight: 32.5, reps: 8 });
  });

  it('also increases when reps exceed maxReps', () => {
    expect(evaluate([log([30, 12], [30, 11], [30, 10])], cfg).kind).toBe('increase');
  });

  it('holds when one set is short of maxReps', () => {
    expect(evaluate([log([30, 10], [30, 10], [30, 9])], cfg)).toEqual({ kind: 'hold', weight: 30 });
  });

  it('holds when fewer sets than prescribed were completed', () => {
    expect(evaluate([log([30, 10], [30, 10])], cfg)).toEqual({ kind: 'hold', weight: 30 });
  });

  it('holds at the heaviest weight when weights are mixed', () => {
    expect(evaluate([log([30, 10], [30, 10], [27.5, 10])], cfg)).toEqual({ kind: 'hold', weight: 30 });
  });

  it('ignores sets that were not ticked off', () => {
    const l = { sets: [...log([30, 10], [30, 10], [30, 10]).sets, { weight: 30, reps: 4, done: false }] };
    expect(evaluate([l], cfg).kind).toBe('increase');
  });

  it('suggests a ~10% deload after two consecutive sessions under minReps', () => {
    const h = [log([40, 8], [40, 7], [40, 6]), log([40, 7], [40, 7], [40, 6])];
    expect(evaluate(h, cfg)).toEqual({ kind: 'deload', from: 40, weight: 35 });
  });

  it('does not deload after a single bad session', () => {
    const h = [log([40, 7], [40, 7], [40, 6]), log([40, 9], [40, 8], [40, 8])];
    expect(evaluate(h, cfg)).toEqual({ kind: 'hold', weight: 40 });
  });

  it('does not deload bodyweight work', () => {
    const h = [log([0, 4], [0, 4], [0, 3]), log([0, 4], [0, 4], [0, 3])];
    expect(evaluate(h, { ...cfg, minReps: 6 })).toEqual({ kind: 'hold', weight: 0 });
  });

  it('adds load to bodyweight work once the range is topped out', () => {
    expect(evaluate([log([0, 10], [0, 10], [0, 10])], cfg)).toEqual({ kind: 'increase', from: 0, weight: 2.5, reps: 8 });
  });

  it('asks for a harder variation when there is no increment (timed holds)', () => {
    expect(evaluate([log([0, 45], [0, 45], [0, 45])], { sets: 3, minReps: 30, maxReps: 45, increment: 0 })).toEqual({ kind: 'harder', weight: 0 });
  });

  it('rounds weights to loadable steps without float drift', () => {
    expect(roundKg(1.25 * 3 + 0.1 + 0.2)).toBe(4.05);
    expect(deloadWeight(42.5, 2.5)).toBe(37.5);
    expect(deloadWeight(12.5, 1.25)).toBe(11.25);
    expect(deloadWeight(2.5, 2.5)).toBe(0);
  });
});
