import { createHash } from 'node:crypto';
import { LIMITS } from '../../docs/srs.js';
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontMatter } from './frontmatter.mjs';

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function isNoteFile(file) {
  const base = path.basename(file);
  return file.toLowerCase().endsWith('.md') && base.toLowerCase() !== 'readme.md' && !base.startsWith('_');
}

function normalizeTags(tags, where) {
  if (tags == null || tags === '') return [];
  if (typeof tags === 'string') tags = tags.split(',').map((s) => s.trim()).filter(Boolean);
  if (!Array.isArray(tags)) throw new Error(`${where}: tags 需要是数组，例如 [inference, memory]`);
  return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
}

const relPath = (root, abs) => path.relative(root, abs).split(path.sep).join('/');

export function loadCards(root) {
  const dir = path.join(root, 'cards');
  const files = walk(dir).filter(isNoteFile);
  const cards = [];
  const seen = new Map();

  for (const abs of files) {
    const rel = relPath(root, abs);
    const raw = fs.readFileSync(abs, 'utf8');
    const parsed = parseFrontMatter(raw, { filename: rel });
    if (!parsed.hasFrontMatter) throw new Error(`${rel}: 缺少 front matter（文件开头的 --- 块）`);
    const d = parsed.data;
    const slug = path.basename(abs, '.md');
    const id = String(d.id ?? '').trim();
    if (!id) throw new Error(`${rel}: front matter 缺少 id`);
    if (id !== slug) throw new Error(`${rel}: id "${id}" 必须和文件名 "${slug}" 一致（不含 .md）`);
    if (!/^[a-z0-9][a-z0-9-_]*$/.test(id)) throw new Error(`${rel}: id 只能使用小写字母、数字、- 和 _`);
    const question = String(d.question ?? '').trim();
    const answer = String(d.answer ?? '').trim();
    if (!question) throw new Error(`${rel}: 缺少 question`);
    if (!answer) throw new Error(`${rel}: 缺少 answer`);
    if (seen.has(id)) throw new Error(`${rel}: id "${id}" 与 ${seen.get(id)} 重复`);
    seen.set(id, rel);

    const type = d.type ?? 'inference';
    if (typeof type !== 'string' || !Object.hasOwn(LIMITS, type)) throw new Error(`${rel}: 未知知识类型 ${type}`);
    // Bind deletion to the exact Markdown revision displayed by Pages.
    const bytes = Buffer.from(raw.replaceAll('\r\n', '\n'));
    const sha = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    cards.push({
      sha,
      type,
      id,
      question,
      answer,
      tags: normalizeTags(d.tags, rel),
      source: String(d.source ?? '').trim(),
      created: String(d.created ?? '').trim(),
      extra: parsed.body.trim(),
      file: rel,
    });
  }

  cards.sort((a, b) => (b.created || '').localeCompare(a.created || '') || a.id.localeCompare(b.id));
  return cards;
}

export function loadFeynman(root) {
  const dir = path.join(root, 'feynman');
  const files = walk(dir).filter(isNoteFile);
  const notes = [];

  for (const abs of files) {
    const rel = relPath(root, abs);
    const raw = fs.readFileSync(abs, 'utf8');
    const parsed = parseFrontMatter(raw, { filename: rel });
    const d = parsed.data;
    const heading = (parsed.body.match(/^#\s+(.+)$/m) || [])[1];
    const title = String(d.title || heading || path.basename(abs, '.md')).trim();
    notes.push({
      title,
      date: String(d.date ?? '').trim(),
      tags: normalizeTags(d.tags, rel),
      file: rel,
      content: parsed.body.trim(),
    });
  }

  notes.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.file.localeCompare(a.file));
  return notes;
}

export function loadTemplates(root) {
  const dir = path.join(root, 'templates');
  const templates = {};
  for (const abs of walk(dir).filter((f) => f.toLowerCase().endsWith('.md'))) {
    templates[path.basename(abs, '.md')] = fs.readFileSync(abs, 'utf8').replace(/\r\n?/g, '\n');
  }
  return templates;
}
