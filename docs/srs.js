// SM-2 style scheduler with four grades, shared by the browser app and Node tests.
//
// grade: 0 = 忘记, 1 = 困难, 2 = 记得, 3 = 简单
// 忘记 → 10 分钟后再来；其他三档沿用 SM-2 的 ease 与间隔规则。

export const DAY_MS = 24 * 60 * 60 * 1000;
export const AGAIN_MS = 10 * 60 * 1000;
export const GRADES = { AGAIN: 0, HARD: 1, GOOD: 2, EASY: 3 };
export const GRADE_LABELS = ['忘记', '困难', '记得', '简单'];

export function createState(now = Date.now()) {
  return {
    due: now,
    interval: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    lastReview: 0,
    introducedAt: 0,
    history: [],
  };
}

export function gradeCard(prev, grade, now = Date.now(), id = crypto.randomUUID()) {
  if (![0, 1, 2, 3].includes(grade)) throw new Error('grade must be 0..3');

  const s = prev
    ? { ...prev, history: Array.isArray(prev.history) ? [...prev.history] : [] }
    : createState(now);

  s.ease = Number.isFinite(s.ease) ? s.ease : 2.5;
  s.interval = Number.isFinite(s.interval) ? s.interval : 0;
  s.reps = Number.isFinite(s.reps) ? s.reps : 0;
  s.lapses = Number.isFinite(s.lapses) ? s.lapses : 0;
  if (!s.introducedAt) s.introducedAt = now;

  if (grade === GRADES.AGAIN) {
    s.lapses += 1;
    s.reps = 0;
    s.ease = Math.max(1.3, Math.round((s.ease - 0.2) * 100) / 100);
    s.interval = 0;
    s.due = now + AGAIN_MS;
  } else {
    if (s.reps === 0) {
      s.interval = grade === GRADES.EASY ? 2 : 1;
    } else if (s.reps === 1) {
      s.interval = grade === GRADES.HARD ? 3 : grade === GRADES.EASY ? 8 : 6;
    } else {
      const factor = grade === GRADES.HARD ? 0.8 : grade === GRADES.EASY ? 1.3 : 1;
      s.interval = Math.max(1, Math.round(s.interval * s.ease * factor));
    }
    const q = grade === GRADES.HARD ? 3 : grade === GRADES.EASY ? 5 : 4;
    s.ease = s.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    s.ease = Math.max(1.3, Math.round(s.ease * 100) / 100);
    s.reps += 1;
    s.due = now + s.interval * DAY_MS;
  }

  s.lastReview = now;
  if (prev && !s.base && prev.history?.length) s.base = checkpoint(prev) || undefined;
  s.history.push({ t: now, g: grade, id });
  return s;
}

// Old clients truncated history at 100. Freeze that prefix as a checkpoint:
// replaying the visible tail from zero would reset ease and repetitions.
function checkpoint(s) {
  if (s.base) return s.base;
  if (!s.history?.length || s.history[0].t !== s.introducedAt) {
    const { history, ...base } = s;
    return base;
  }
  return null;
}

export function mergeStates(a, b) {
  if (!a && !b) return null;
  const states = [a, b].filter(Boolean);
  const base = states.map(checkpoint).filter(Boolean)
    .sort((x, y) => y.lastReview - x.lastReview || JSON.stringify(x).localeCompare(JSON.stringify(y)))[0];
  const events = new Map();
  for (const state of states) {
    for (const { t, g, id } of state.history || []) {
      const key = id || 'legacy-' + t + '-' + g;
      events.set(key, { t, g, id: key });
    }
  }
  const history = [...events.values()].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1));
  let result = base ? { ...base, base } : null;
  for (const event of history) {
    if (base && event.t <= base.lastReview) continue;
    // Avoid copying the accumulated history at every replay step.
    result = gradeCard(result, event.g, event.t, event.id);
    result.history = [];
  }
  return { ...result, history };
}

// Local calendar date, e.g. 2026-12-21.
export function dayKey(t) {
  const d = new Date(t);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
