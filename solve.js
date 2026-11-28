// makefun-diff's patch, computed with a flat Myers search. The edit script is the
// one makefun-diff 1.0.0 picks: common prefix and suffix trimmed, then the greedy
// search with deletions winning ties, snakes followed to the end, and no edge
// pruning. Everything here works on integer line ids, so the hot loop compares
// small numbers rather than strings.

const KEEP = 0;
const DELETE = 1;
const INSERT = 2;
const CONTEXT = 3;
const FORMAT = 'makefun-diff/1';
const MISSING = -2;

function splitLines(text) {
  const parts = text.split('\n');
  const last = parts.length - 1;
  const lines = new Array(parts.length);
  let n = 0;
  for (let i = 0; i < last; i++) lines[n++] = parts[i] + '\n';
  if (parts[last] !== '') lines[n++] = parts[last];
  lines.length = n;
  return lines;
}

function intern(lines, table) {
  const ids = new Int32Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let id = table.get(line);
    if (id === undefined) {
      id = table.size;
      table.set(line, id);
    }
    ids[i] = id;
  }
  return ids;
}

// Runs of the middle region (prefix and suffix already removed), as pairs
// [kind, count] in forward order.
function middleRuns(a, aBase, n, b, bBase, m) {
  let oldPos = -1;
  let newPos = -1;
  while (oldPos + 1 < n && newPos + 1 < m && a[aBase + oldPos + 1] === b[bBase + newPos + 1]) {
    oldPos++;
    newPos++;
  }
  if (oldPos + 1 >= n && newPos + 1 >= m) return [];

  const trace = [Int32Array.of(oldPos)];
  let prev = trace[0];
  const maxEdit = n + m;
  let finalD = 0;
  let finalK = 0;
  let finalOld = oldPos;
  let reached = false;

  for (let d = 1; d <= maxEdit && !reached; d++) {
    const curr = new Int32Array(d + 1).fill(MISSING);
    const span = d - 1;
    for (let k = -d; k <= d; k += 2) {
      let remove = MISSING;
      let add = MISSING;
      if (k - 1 >= -span && k - 1 <= span) remove = prev[(k - 1 + span) >> 1];
      if (k + 1 >= -span && k + 1 <= span) add = prev[(k + 1 + span) >> 1];

      const canRemove = remove !== MISSING && remove + 1 < n;
      const canAdd = add !== MISSING && add - k < m;
      if (!canRemove && !canAdd) continue;

      const byDeletion = canRemove ? remove + 1 : -2;
      const byInsertion = canAdd ? add : -2;
      let pos = byDeletion >= byInsertion ? byDeletion : byInsertion;
      let np = pos - k;
      while (np + 1 < m && pos + 1 < n && a[aBase + pos + 1] === b[bBase + np + 1]) {
        pos++;
        np++;
      }
      curr[(k + d) >> 1] = pos;
      if (pos + 1 >= n && np + 1 >= m) {
        finalD = d;
        finalK = k;
        finalOld = pos;
        reached = true;
        break;
      }
    }
    trace.push(curr);
    prev = curr;
  }
  if (!reached) throw new Error('makefun-diff: the search ended without reaching both ends');

  // Walk the winning path backwards, noting each snake and the edit that led to it.
  const back = [];
  let d = finalD;
  let k = finalK;
  let endOld = finalOld;
  while (d > 0) {
    const layer = trace[d - 1];
    const span = d - 1;
    let remove = MISSING;
    let add = MISSING;
    if (k - 1 >= -span && k - 1 <= span) remove = layer[(k - 1 + span) >> 1];
    if (k + 1 >= -span && k + 1 <= span) add = layer[(k + 1 + span) >> 1];

    const canRemove = remove !== MISSING && remove + 1 < n;
    const canAdd = add !== MISSING && add - k < m;
    const byDeletion = canRemove ? remove + 1 : -2;
    const byInsertion = canAdd ? add : -2;
    const deletion = byDeletion >= byInsertion;
    const startOld = deletion ? byDeletion : byInsertion;
    const beforeEdit = deletion ? remove : add;

    const snake = endOld - startOld;
    if (snake > 0) back.push(KEEP, snake);
    back.push(deletion ? DELETE : INSERT, 1);
    k = deletion ? k - 1 : k + 1;
    endOld = beforeEdit;
    d--;
  }
  if (endOld + 1 > 0) back.push(KEEP, endOld + 1);

  const runs = [];
  for (let i = back.length - 2; i >= 0; i -= 2) {
    const kind = back[i];
    const count = back[i + 1];
    const at = runs.length;
    if (at > 0 && runs[at - 2] === kind) runs[at - 1] += count;
    else {
      runs.push(kind, count);
    }
  }
  return runs;
}

function mark(op, line) {
  if (line.charCodeAt(line.length - 1) === 10) return op + line;
  return op + line + '\n%\n';
}

export function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const oldLines = splitLines(input.old);
  const newLines = splitLines(input.new);
  const n = oldLines.length;
  const m = newLines.length;

  const table = new Map();
  const a = intern(oldLines, table);
  const b = intern(newLines, table);

  let prefix = 0;
  while (prefix < n && prefix < m && a[prefix] === b[prefix]) prefix++;
  let suffix = 0;
  while (suffix < n - prefix && suffix < m - prefix && a[n - 1 - suffix] === b[m - 1 - suffix]) suffix++;

  const runs = middleRuns(a, prefix, n - prefix - suffix, b, prefix, m - prefix - suffix);

  let o = prefix;
  let p = prefix;
  let deleted = 0;
  let inserted = 0;
  const changes = [];
  for (let i = 0; i < runs.length; i += 2) {
    const kind = runs[i];
    const count = runs[i + 1];
    if (kind === KEEP) {
      o += count;
      p += count;
      continue;
    }
    let c = changes.length > 0 ? changes[changes.length - 1] : undefined;
    if (c === undefined || c.o + c.dels !== o || c.p + c.ins !== p) {
      c = { o, p, dels: 0, ins: 0 };
      changes.push(c);
    }
    if (kind === DELETE) {
      c.dels += count;
      o += count;
      deleted += count;
    } else {
      c.ins += count;
      p += count;
      inserted += count;
    }
  }

  const hunks = [];
  let current = null;
  let previous = null;
  for (const c of changes) {
    if (current !== null && c.o - (previous.o + previous.dels) <= 2 * CONTEXT) current.push(c);
    else {
      current = [c];
      hunks.push(current);
    }
    previous = c;
  }

  const out = [`${FORMAT} old=${n} new=${m} hunks=${hunks.length} deleted=${deleted} inserted=${inserted}\n`];
  for (const h of hunks) {
    const first = h[0];
    const last = h[h.length - 1];
    const oldStart = Math.max(0, first.o - CONTEXT);
    const newStart = first.p - (first.o - oldStart);
    const after = Math.min(CONTEXT, n - (last.o + last.dels));
    const oldEnd = last.o + last.dels + after;
    const newEnd = last.p + last.ins + after;
    out.push(`@ ${oldStart + 1} ${oldEnd - oldStart} ${newStart + 1} ${newEnd - newStart}\n`);

    let at = oldStart;
    for (const c of h) {
      for (; at < c.o; at++) out.push(mark('=', oldLines[at]));
      for (let i = 0; i < c.dels; i++) out.push(mark('-', oldLines[c.o + i]));
      for (let i = 0; i < c.ins; i++) out.push(mark('+', newLines[c.p + i]));
      at = c.o + c.dels;
    }
    for (; at < oldEnd; at++) out.push(mark('=', oldLines[at]));
  }
  return out.join('');
}
