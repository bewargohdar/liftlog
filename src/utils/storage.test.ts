import { describe, expect, it } from 'vitest';
import type { AppData } from '../types';
import { finishSession, startSession } from './session';
import { defaultData, parseData, serialize } from './storage';

function withOneWorkout(): AppData {
  let d = startSession(defaultData(), defaultData().program[0]);
  const active = d.active!;
  active.exercises[0].sets = active.exercises[0].sets.map(() => ({ weight: 31.25, reps: 9, done: true }));
  active.exercises[0].note = 'seat 4';
  d = finishSession(d).data;
  return { ...d, settings: { ...d.settings, lang: 'ku', weightStep: 1.25 } };
}

describe('backup', () => {
  it('round-trips an export through import unchanged', () => {
    const data = withOneWorkout();
    expect(data.sessions).toHaveLength(1);
    expect(parseData(JSON.parse(serialize(data)))).toEqual(data);
  });

  it('rejects files that are not LiftLog backups', () => {
    expect(parseData({ nope: 1 })).toBeNull();
    expect(parseData([])).toBeNull();
    expect(parseData({ version: 2, program: [], sessions: [] })).toBeNull();
    expect(parseData({ version: 1, program: [{ id: 'x' }], sessions: [] })).toBeNull();
  });

  it('fills missing exercise fields with defaults', () => {
    const parsed = parseData({ version: 1, sessions: [], program: [{ id: 'd', name: 'Day', exercises: [{ id: 'e', name: 'Lift', sets: 3, minReps: 8, maxReps: 10 }] }] });
    expect(parsed?.program[0].exercises[0]).toMatchObject({ unit: 'reps', restSec: 60, increment: 2.5 });
    expect(parsed?.settings.lang).toBe('en');
  });
});
