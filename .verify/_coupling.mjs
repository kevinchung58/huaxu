/* _coupling -- what `js/site.js` is made of, measured before anyone cuts it.

   `TODO.md` section 3 P3 asks for one 9,479-line closure to become native ES modules. Two things
   make that expensive, and both are numbers rather than opinions:

     1. how many top-level names there are, and how much of the file each one is reachable from --
        a name that most of the file reads is an *interface* whether or not anyone wrote it down;
     2. how the sections of the file depend on each other, so a cut can be made at a seam instead of
        wherever the line count happens to look tidy.

   This reads the file as text (it is one closure with plain `const`/`function` statements at two
   spaces of indent, so the top level is legible without a JS parser) and reports, per section:

     - names declared in it, and how many other sections reference them;
     - the names the whole file leans on (`fan-in`: how many sections read the name, and how many
       times the identifier appears outside its own declaration).

   A name declared and read in one section is local work. A name read from five sections is part of
   the interface a split has to design. This is the measurement that turns "288 names" into a list
   with sizes.

   Diagnostic, exit 0. Run:  node .verify/_coupling.mjs   [FILE=js/site.js]
*/
import fs from "node:fs";
import { siteFiles } from "../bin/site-sources.mjs";

/* Default: the whole page programme, joined in load order -- the unit a split has to keep working.
   `FILE=js/site.js` measures one part (that is how the lane's own 9,045 lines were measured before
   the first cut). */
const FILE = process.env.FILE || "(programme)";
const src = FILE === "(programme)"
  ? siteFiles().map((f) => fs.readFileSync(f, "utf8")).join("\n")
  : fs.readFileSync(FILE, "utf8");
const lines = src.split("\n");
if (FILE === "(programme)") {
  for (const f of siteFiles()) {
    console.log(`${f.padEnd(18)} ${String(fs.readFileSync(f, "utf8").split("\n").length).padStart(5)} lines`);
  }
  console.log("");
}

/* The file's own section markers -- the dashed comment lines such as "the model kit (round 36)".
   A name belongs to the last marker above it; the text before the first one is the section "(top)". */
const marks = [];
lines.forEach((l, i) => {
  const m = l.match(/^\s*\/\* -{3,}\s*(.+?)\s*-{3,}/);
  if (m) marks.push({ line: i, name: m[1].replace(/\s*\(round [^)]*\)\s*$/, "") });
});
const sectionOf = (line) => {
  let best = "(top)";
  for (const m of marks) if (m.line <= line) best = m.name;
  return best;
};

/* Top-level declarations of the closure: two spaces of indent, `const`/`let`/`function`, possibly
   several names in one destructuring-free list (`const a = 1, b = 2;` takes only `a` and is rare
   enough here to under-count by a handful). */
const decls = [];
lines.forEach((l, i) => {
  const m = l.match(/^ {2}(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/);
  if (m) decls.push({ name: m[1], line: i, section: sectionOf(i) });
});
const byName = new Map();
for (const d of decls) if (!byName.has(d.name)) byName.set(d.name, d);

const occurrences = (name) => {
  const re = new RegExp(`(?<![\\w$.])${name.replace(/\$/g, "\\$")}(?![\\w$])`, "g");
  return (src.match(re) || []).length;
};
const sectionsReading = (name, own) => {
  const re = new RegExp(`(?<![\\w$.])${name.replace(/\$/g, "\\$")}(?![\\w$])`, "g");
  const seen = new Set();
  lines.forEach((l, i) => {
    re.lastIndex = 0;
    if (re.test(l) && sectionOf(i) !== own) seen.add(sectionOf(i));
  });
  return seen;
};

const rows = [...byName.values()].map((d) => {
  const n = occurrences(d.name);
  const reads = sectionsReading(d.name, d.section);
  return { ...d, uses: n - 1, sections: reads.size, readers: [...reads] };
}).sort((a, b) => b.sections - a.sections || b.uses - a.uses);

console.log(`${FILE}: ${lines.length} lines, ${marks.length} sections, ${byName.size} top-level names`);
console.log(`\n${"name".padEnd(22)} ${"line".padStart(5)} ${"uses".padStart(5)} ${"sections".padStart(8)}  declared in`);
for (const r of rows.slice(0, 40)) {
  console.log(`${r.name.padEnd(22)} ${String(r.line + 1).padStart(5)} ${String(r.uses).padStart(5)} ${String(r.sections).padStart(8)}  ${r.section}`);
}

/* Every section, with how many of its own names are read elsewhere -- a section whose names are
   read nowhere else is a candidate for the first cut, because moving it cannot change behaviour. */
console.log("\nsections");
const bySection = new Map();
for (const r of rows) {
  const e = bySection.get(r.section) || { names: 0, shared: 0, lines: 0 };
  e.names++;
  if (r.sections > 0) e.shared++;
  bySection.set(r.section, e);
}
for (const m of marks.concat([{ line: lines.length, name: null }])) { /* sections measured by span */ }
let start = 0;
const spans = [];
marks.forEach((m, i) => {
  if (i > 0) spans.push({ name: marks[i - 1].name, from: marks[i - 1].line, to: m.line });
});
spans.push({ name: marks.length ? marks[marks.length - 1].name : "(top)", from: marks.length ? marks[marks.length - 1].line : 0, to: lines.length });
spans.unshift({ name: "(top)", from: 0, to: marks.length ? marks[0].line : lines.length });
for (const s of spans) {
  const e = bySection.get(s.name);
  if (!e) continue;
  console.log(`  ${s.name.padEnd(34)} ${String(s.to - s.from).padStart(5)} lines  ` +
              `${String(e.names).padStart(3)} names  ${String(e.shared).padStart(3)} read elsewhere`);
}

/* P3: every seam named -- the boundary between each pair of adjacent sections, with the names
   that cross it. A name declared in the earlier section and read in the later one is the forward
   interface of that cut; the reverse is the backward interface. This is the list a split designs
   against, and `verify-sources` keeps the file honest (order, one `?v=`, no duplicate top-level
   spelling) while `_shadow.py` keeps every crossing name single-meaning (0 re-declared deeper). */
console.log("\nseams (boundary -> the names that cross it)");
for (let i = 0; i + 1 < spans.length; i++) {
  const a = spans[i], b = spans[i + 1];
  const fwd = rows.filter((r) => r.line >= a.from && r.line < a.to && r.readers.includes(b.name)).map((r) => r.name);
  const bwd = rows.filter((r) => r.line >= b.from && r.line < b.to && r.readers.includes(a.name)).map((r) => r.name);
  const label = `${a.name} -> ${b.name}`;
  console.log(`  ${String(i + 1)}. ${label}`);
  console.log(`     forward  (${fwd.length}): ${fwd.slice(0, 14).join(", ")}${fwd.length > 14 ? ", …" : ""}`);
  console.log(`     backward (${bwd.length}): ${bwd.slice(0, 14).join(", ")}${bwd.length > 14 ? ", …" : ""}`);
}

const unread = rows.filter((r) => r.uses === 0).map((r) => r.name);
console.log(`\nnames declared and never read as an identifier (may be exported or dead): ${unread.length}` +
            (unread.length ? `\n  ${unread.join(", ")}` : ""));
const hub = rows.filter((r) => r.sections >= 5);
console.log(`names read from 5+ sections (the interface a split must design): ${hub.length}`);
