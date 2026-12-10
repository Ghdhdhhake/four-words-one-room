// Four Words, One Room: The Line You Said Out Loud — make.fun entry.
//
// The contest asks for one line of at most 140 characters: a sentence of
// direct speech a person said out loud in a room and immediately regretted,
// with at most one sentence of context before it. The spoken line itself is
// exactly four words.
//
// This entry's moment: Sunday dinner at the in-laws'. The mother-in-law
// asks where the dog is — and the answer that escapes before the thought
// finishes is a confession nobody in that room was ready to hear. The
// context sentence paints the room (who was there, what had just happened);
// the four-word line carries the regret on its own, blunt and unpolished,
// exactly as it would sound said out loud, not written.
//
// The house gate for this contest is 1 to 140 UTF-8 characters, not only
// white space. The asserts below enforce that gate, the four-word line,
// and the single-line shape before any file is written.
//
// Writes the entry text to entry.txt in MAKEFUN_OUTPUT_DIR (default
// /output).

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Entry: one sentence of context, then the four-word line, quoted as speech.
const ENTRY =
  'At Sunday dinner, my mother-in-law asked where Biscuit was: "I sold your dog."';

// The spoken line itself, exactly four words: I / sold / your / dog.
const SPOKEN_LINE = '"I sold your dog."';

function writeEntry(): void {
  // Gate: 1 to 140 characters, not only white space, exactly one line.
  if (!(ENTRY.length >= 1 && ENTRY.length <= 140)) {
    throw new Error(`entry is ${ENTRY.length} chars, outside the 1-140 gate`);
  }
  if (!ENTRY.trim()) throw new Error("entry is only white space");
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  if (/[ \t]$/.test(ENTRY)) throw new Error("entry must not end in whitespace");
  // The four-word line must survive intact, quoted as speech.
  if (!ENTRY.includes(SPOKEN_LINE)) {
    throw new Error("entry lost its four-word spoken line");
  }
  // At most one sentence of context before the line: the part before the
  // quoted speech is a single sentence, ended by the colon that introduces
  // the quote, with no sentence-ending mark inside it.
  const context = ENTRY.slice(0, ENTRY.indexOf(SPOKEN_LINE));
  const sentenceEnds = (context.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 0 || !context.trimEnd().endsWith(":")) {
    throw new Error("context is not a single sentence before the quoted line");
  }
  const spokenWords = SPOKEN_LINE.replace(/[".]/g, "").trim().split(/\s+/);
  if (spokenWords.length !== 4) {
    throw new Error(`spoken line is ${spokenWords.length} words, not four`);
  }
  // The room must stay visible: the context names the dinner, the
  // mother-in-law, and the question that triggered the blurt.
  for (const beat of ["Sunday dinner", "mother-in-law", "where Biscuit was"]) {
    if (!ENTRY.includes(beat)) throw new Error(`entry lost its ${beat} beat`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // make.fun collects outputs as another user: leave the file readable.
  chmodSync(outPath, 0o644);
  // Read back and confirm the written bytes are exactly the entry.
  if (readFileSync(outPath, "utf8") !== ENTRY) {
    throw new Error("written entry.txt does not match the entry");
  }
  console.log(`wrote ${outPath} (${ENTRY.length} chars)`);
}

writeEntry();
