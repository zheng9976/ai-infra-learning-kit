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

export function gradeCard(prev, grade, now = Date.now()) {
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
  s.history.push({ t: now, g: grade });
  if (s.history.length > 100) s.history = s.history.slice(-100);
  return s;
}

// Merge two states of the same card: the more recently reviewed one wins.
export function mergeStates(a, b) {
  if (!a && !b) return null;
  if (!a) return { ...b, history: Array.isArray(b.history) ? [...b.history] : [] };
  if (!b) return { ...a, history: Array.isArray(a.history) ? [...a.history] : [] };
  const aw = Number(a.lastReview) || 0;
  const bw = Number(b.lastReview) || 0;
  const winner = aw >= bw ? a : b;
  return { ...winner, history: Array.isArray(winner.history) ? [...winner.history] : [] };
}

// Local calendar date, e.g. 2026-12-21.
export function dayKey(t) {
  const d = new Date(t);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
