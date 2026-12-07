import type { Exercise, Unit, WorkoutDay } from '../types';

type Opt = { unit?: Unit; perSide?: boolean; increment?: number };

function ex(id: string, name: string, nameKu: string, sets: number, min: number, max: number, rest: number, increment: number, o: Opt = {}): Exercise {
  return { id, name, nameKu, sets, minReps: min, maxReps: max, restSec: rest, increment, unit: o.unit ?? 'reps', ...(o.perSide ? { perSide: true } : {}) };
}

const UPPER = 2.5;
const LOWER = 5;

/** 4-day Upper/Lower beginner split. Users can edit everything in Settings → Program. */
export function defaultProgram(): WorkoutDay[] {
  return [
    {
      id: 'upper-a', name: 'Upper Body A', nameKu: 'بەشی سەرەوە A',
      exercises: [
        ex('bench-press', 'Barbell Bench Press', 'پاڵنانی سنگ بە باربێڵ', 3, 8, 10, 90, UPPER),
        ex('lat-pulldown', 'Lat Pulldown', 'ڕاکێشانی لات بۆ خوارەوە', 3, 8, 10, 90, UPPER),
        ex('db-shoulder-press', 'Seated DB Shoulder Press', 'پاڵنانی شان بە دەمبڵ (بە دانیشتنەوە)', 3, 8, 10, 60, UPPER),
        ex('cable-row', 'Seated Cable Row', 'ڕاکێشانی کێبڵ بە دانیشتنەوە', 3, 10, 12, 60, UPPER),
        ex('db-curl', 'DB Bicep Curl', 'نوشتاندنەوەی بایسێپس بە دەمبڵ', 2, 10, 12, 45, UPPER),
        ex('triceps-pushdown', 'Triceps Pushdown', 'پاڵنانی ترایسێپس بۆ خوارەوە', 2, 10, 12, 45, UPPER),
      ],
    },
    {
      id: 'lower-a', name: 'Lower Body A', nameKu: 'بەشی خوارەوە A',
      exercises: [
        ex('back-squat', 'Barbell Back Squat', 'سکوات بە باربێڵ لەسەر پشت', 3, 8, 10, 120, LOWER),
        ex('rdl', 'Romanian Deadlift', 'دێدلیفتی ڕۆمانی', 3, 8, 10, 90, LOWER),
        ex('leg-press', 'Leg Press', 'پاڵنانی قاچ', 3, 10, 12, 90, LOWER),
        ex('leg-curl', 'Leg Curl', 'نوشتاندنەوەی قاچ', 3, 10, 12, 60, LOWER),
        ex('standing-calf', 'Standing Calf Raise', 'بەرزکردنەوەی پاژنە بە پێوە', 3, 12, 15, 45, LOWER),
        ex('plank', 'Plank', 'پلانک', 3, 30, 45, 45, 0, { unit: 'sec' }),
      ],
    },
    {
      id: 'upper-b', name: 'Upper Body B', nameKu: 'بەشی سەرەوە B',
      exercises: [
        ex('incline-db-press', 'Incline DB Press', 'پاڵنانی سنگی لار بە دەمبڵ', 3, 8, 10, 90, UPPER),
        ex('pull-up', 'Pull-Up', 'خۆهەڵکێشان (پوڵ ئەپ)', 3, 6, 10, 90, UPPER),
        ex('chest-fly', 'Machine Chest Fly', 'فلای سنگ بە ئامێر', 3, 10, 12, 60, UPPER),
        ex('face-pull', 'Cable Face Pull', 'ڕاکێشانی کێبڵ بەرەو ڕوخسار', 3, 12, 15, 60, UPPER),
        ex('hammer-curl', 'Hammer Curl', 'نوشتاندنەوەی چەکوشی', 2, 10, 12, 45, UPPER),
        ex('oh-triceps', 'Overhead Triceps Extension', 'درێژکردنەوەی ترایسێپس لە سەروو سەر', 2, 10, 12, 45, UPPER),
      ],
    },
    {
      id: 'lower-b', name: 'Lower Body B', nameKu: 'بەشی خوارەوە B',
      exercises: [
        ex('deadlift', 'Conventional Deadlift', 'دێدلیفتی ئاسایی', 3, 6, 8, 120, LOWER),
        ex('front-squat', 'Front/Goblet Squat', 'سکواتی پێشەوە / گۆبڵێت', 3, 8, 10, 90, LOWER),
        ex('walking-lunge', 'Walking Lunge', 'لەنجی ڕۆیشتن', 3, 10, 12, 90, LOWER, { perSide: true }),
        ex('leg-extension', 'Leg Extension', 'درێژکردنەوەی قاچ', 3, 12, 15, 60, LOWER),
        ex('seated-calf', 'Seated Calf Raise', 'بەرزکردنەوەی پاژنە بە دانیشتنەوە', 3, 12, 15, 45, LOWER),
        ex('knee-raise', 'Hanging Knee Raise', 'بەرزکردنەوەی ئەژنۆ بە هەڵواسراوی', 3, 10, 15, 45, UPPER),
      ],
    },
  ];
}

/** Kurdish names of the built-in exercises, keyed by id and English name (used to upgrade older saved data). */
export const seedKurdishNames: Map<string, { name: string; nameKu: string }> = new Map(
  defaultProgram().flatMap((d) => d.exercises.map((e) => [e.id, { name: e.name, nameKu: e.nameKu! }] as const)),
);
