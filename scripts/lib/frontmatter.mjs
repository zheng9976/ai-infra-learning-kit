// Minimal YAML front-matter parser for the subset used in this repository.
// Supported: key: value, quoted strings, inline arrays [a, b], nested "- item"
// lists, and literal / folded blocks (| and >). No external dependencies.

function unquote(raw) {
  const s = raw.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s);
    } catch {
      throw new Error(`双引号字符串无法解析：${s}`);
    }
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
}

function splitInlineList(inner) {
  const items = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (quote === '"' && ch === '\\' && i + 1 < inner.length) {
        cur += inner[++i];
        continue;
      }
      if (ch === quote) {
        if (quote === "'" && inner[i + 1] === "'") {
          cur += inner[++i];
          continue;
        }
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      items.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (quote) throw new Error('数组里有未闭合的引号');
  if (cur.trim()) items.push(cur);
  return items.map(unquote);
}

function stripIndent(block) {
  while (block.length && block[block.length - 1].trim() === '') block.pop();
  const indents = block.filter((l) => l.trim() !== '').map((l) => l.match(/^[ \t]*/)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return block.map((l) => l.slice(min));
}

export function parseFrontMatter(text, { filename = 'file' } = {}) {
  const src = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = src.split('\n');
  if (lines[0].trim() !== '---') {
    return { data: {}, body: src, hasFrontMatter: false };
  }
  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---' || lines[i].trim() === '...') {
      end = i;
      break;
    }
  }
  if (end === -1) throw new Error(`${filename}: front matter 缺少结束的 ---`);

  const data = {};
  const fm = lines.slice(1, end);
  let i = 0;
  while (i < fm.length) {
    const line = fm[i];
    if (line.trim() === '' || line.trim().startsWith('#')) {
      i++;
      continue;
    }
    if (/^[ \t]/.test(line)) {
      throw new Error(`${filename}: front matter 第 ${i + 2} 行不应缩进：${line}`);
    }
    const m = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!m) throw new Error(`${filename}: front matter 第 ${i + 2} 行无法解析：${line}`);
    const key = m[1];
    const rest = (m[2] ?? '').trim();

    if (rest === '|' || rest === '|-' || rest === '|+' || rest === '>' || rest === '>-' || rest === '>+') {
      const folded = rest.startsWith('>');
      const block = [];
      let j = i + 1;
      while (j < fm.length && (fm[j].trim() === '' || /^[ \t]/.test(fm[j]))) {
        block.push(fm[j]);
        j++;
      }
      const cleaned = stripIndent(block);
      data[key] = folded ? cleaned.join('\n').replace(/\s*\n\s*/g, ' ').trim() : cleaned.join('\n');
      i = j;
      continue;
    }

    if (rest === '') {
      const items = [];
      let j = i + 1;
      while (j < fm.length) {
        const l = fm[j];
        if (l.trim() === '') {
          j++;
          continue;
        }
        const lm = l.match(/^[ \t]*-\s+(.*)$/);
        if (lm) {
          items.push(unquote(lm[1]));
          j++;
          continue;
        }
        break;
      }
      data[key] = items.length ? items : '';
      i = j;
      continue;
    }

    if (rest.startsWith('[')) {
      if (!rest.endsWith(']')) throw new Error(`${filename}: front matter 的 ${key} 数组应以 ] 结尾`);
      data[key] = splitInlineList(rest.slice(1, -1));
    } else {
      data[key] = unquote(rest);
    }
    i++;
  }

  const body = lines.slice(end + 1).join('\n').replace(/^\n+/, '');
  return { data, body, hasFrontMatter: true };
}
