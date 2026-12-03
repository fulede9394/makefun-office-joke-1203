// One-Line Office Joke Laugh-Off.
// make.fun competition u-pucuys-one-line-office-joke-laugh-off-6a6d93c1.
//
// This program writes the entry — one original joke about office life — to
// /output/entry.txt. The gate takes UTF-8 text of 1 to 200 characters, not
// only white space, on a single line; the judge compares jokes two at a
// time and picks the funnier one, so the joke needs a fresh twist instead
// of recycled printer, meeting or Monday material.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 standard library only; no network, no dependencies.

import * as fs from 'node:fs';
import * as path from 'node:path';

// Everything about the entry in one place: the joke itself, the gate's
// limits, and where it goes. The joke is the entry; the rest is plumbing.
const JOKE_SPEC = {
  competition: 'u-pucuys-one-line-office-joke-laugh-off-6a6d93c1',
  fileName: 'entry.txt',
  minChars: 1,
  maxChars: 200,
  // The joke: the office plant — the one thing in the building nobody can
  // lay off — has outlasted three managers, two restructures and a layoff
  // round. Specific, in-character for open-plan life, and the punchline
  // lands on the last three words.
  text: "The office plant has survived three managers, two restructures and one layoff round — it's the only one here with job security.",
} as const;

type EmitReport = {
  destination: string;
  characters: number;
  bytes: number;
};

// The output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when
// the program is run by hand.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== '') return fromEnv;
  return '/output';
}

// The gate's own checks, run here before anything is written: one line,
// 1 to 200 characters, and more than white space. A failure is a hard
// error, not a silent partial entry.
function validateEntry(text: string): string[] {
  const faults: string[] = [];
  if (text.length < JOKE_SPEC.minChars) {
    faults.push(`entry is ${text.length} characters, under the ${JOKE_SPEC.minChars} minimum`);
  }
  if (text.length > JOKE_SPEC.maxChars) {
    faults.push(`entry is ${text.length} characters, over the ${JOKE_SPEC.maxChars} maximum`);
  }
  if (text.trim().length === 0) {
    faults.push('entry is only white space');
  }
  if (text !== text.trim()) {
    faults.push('entry starts or ends with white space');
  }
  if (text.includes('\n') || text.includes('\r')) {
    faults.push('entry spans more than one line');
  }
  return faults;
}

function emitEntry(): EmitReport {
  const faults = validateEntry(JOKE_SPEC.text);
  if (faults.length > 0) {
    for (const fault of faults) console.error(`entry invalid: ${fault}`);
    process.exit(1);
  }
  const outDir = resolveOutputDir();
  fs.mkdirSync(outDir, { recursive: true });
  const destination = path.join(outDir, JOKE_SPEC.fileName);
  const encoded = Buffer.from(JOKE_SPEC.text, 'utf8');
  fs.writeFileSync(destination, encoded);
  return {
    destination,
    characters: JOKE_SPEC.text.length,
    bytes: encoded.length,
  };
}

function main(): void {
  const report = emitEntry();
  console.log(
    `${JOKE_SPEC.competition}: wrote ${report.characters} characters ` +
      `(${report.bytes} bytes) to ${report.destination}`,
  );
}

main();
