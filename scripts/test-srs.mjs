import assert from 'node:assert/strict';
import { AGAIN_MS, DAY_MS, dayKey, gradeCard, mergeStates } from '../docs/srs.js';

const t0 = Date.UTC(2026, 0, 1, 4, 0, 0);

// All first grades get reinforcement, then gaps are relative to the actual review.
for (const grade of [0, 1, 2, 3]) {
  const first = gradeCard(undefined, grade, t0);
  assert.equal(first.due, t0 + AGAIN_MS);
  assert.equal(first.interval, 0);
  assert.equal(first.introducedAt, t0);
}

let s = gradeCard(undefined, 2, t0);
for (const day of [1, 3, 7, 14, 30, 60, 90, 270]) {
  s = gradeCard(s, 2, s.due);
  assert.equal(s.due, t0 + AGAIN_MS + day * DAY_MS);
}
const limits = { fundamentals: 365, inference: 180, transformer: 180, distributed: 180,
  vllm: 90, ascend: 90, troubleshooting: 60 };
for (const [type, limit] of Object.entries(limits)) {
  let card;
  for (let i = 0; i < 12; i++) {
    card = gradeCard(card, 3, card?.due ?? t0, { type });
    assert.ok(card.interval <= limit);
  }
  assert.equal(card.interval, Math.min(limit, 270));
  assert.equal(mergeStates(card, card, type).due, card.due);
  const old = { ...card, interval: 1502, history: [] };
  assert.equal(mergeStates(old, null, type).due, old.lastReview + limit * DAY_MS);
}

// Replay pre-upgrade events with their original scheduling semantics.
const oldFirst = gradeCard(undefined, 2, t0, { staged: false });
const oldSecond = gradeCard(oldFirst, 2, oldFirst.due, { staged: false });
assert.equal(mergeStates(oldFirst, oldSecond).interval, 6);
const mixed = gradeCard(oldSecond, 2, oldSecond.due);
assert.equal(mergeStates(mixed, oldSecond).due, mixed.due);

s = gradeCard(undefined, 2, t0);
s = gradeCard(s, 2, s.due);
s = gradeCard(s, 2, s.due);
assert.equal(gradeCard(s, 1, s.due).interval, 2);
assert.equal(gradeCard(s, 3, s.due).interval, 6);

// 忘记 → 10 分钟后重来，lapses+1，ease 降低，reps 清零
const forgotten = gradeCard(s, 0, t0 + 22 * DAY_MS);
assert.equal(forgotten.reps, 0);
assert.equal(forgotten.interval, 0);
assert.equal(forgotten.lapses, 1);
assert.equal(forgotten.due, t0 + 22 * DAY_MS + AGAIN_MS);
assert.ok(Math.abs(forgotten.ease - 2.3) < 1e-9);

// 忘了之后再次记得 → 重新从 1 天开始
const relearned = gradeCard(forgotten, 2, t0 + 23 * DAY_MS);
assert.equal(relearned.interval, 1);
assert.equal(relearned.reps, 1);

const easy = gradeCard(undefined, 3, t0);
// 不修改传入对象
const before = JSON.stringify(easy);
gradeCard(easy, 0, t0 + 1000);
assert.equal(JSON.stringify(easy), before);

// 合并：共同历史不重复计分
const older = gradeCard(undefined, 2, t0);
const newer = gradeCard(older, 3, t0 + DAY_MS);
assert.equal(mergeStates(older, newer).due, newer.due);
assert.equal(mergeStates(newer, older).lastReview, newer.lastReview);
assert.equal(mergeStates(null, null), null);
assert.equal(mergeStates(newer, null).reps, newer.reps);

assert.match(dayKey(Date.now()), /^\d{4}-\d{2}-\d{2}$/);


const left = gradeCard(s, 1, t0 + 10 * DAY_MS);
const right = gradeCard(s, 2, t0 + 10 * DAY_MS);
const merged = mergeStates(left, right);
assert.deepEqual(merged, mergeStates(right, left));
assert.deepEqual(merged, mergeStates(merged, right));
assert.equal(merged.history.length, s.history.length + 2);

const legacy = { ...s, history: s.history.slice(1).map(({ t, g }) => ({ t, g })) };
const upgraded = mergeStates(legacy, gradeCard(legacy, 2, t0 + 12 * DAY_MS));
assert.equal(upgraded.reps, legacy.reps + 1);
assert.deepEqual(mergeStates(legacy, upgraded), upgraded);

console.log('✔ srs tests passed');
