import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Mechanism: one specific dinner-table rule only this mom enforces
// (rice first, the chicken thigh is reserved for guests), then a second
// beat with a counted consequence — all 14 plates, including father's —
// so the catchphrase carries a scene, a number, and a price.
const ENTRY =
  "Rice first — the chicken thigh is for guests; take it again and you're washing all 14 plates tonight, including your father's.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// not only white space. The form checks below encode this line's shape:
// a single line, one sentence, the guests rule and the plate count present.
const MAX_LENGTH = 200;

function fail(reason: string): never {
  throw new Error(reason);
}

function validate(line: string): void {
  const rules: Array<[boolean, string]> = [
    [line.trim().length === 0, "entry must not be blank"],
    [line.includes("\n") || line.includes("\r"), "entry must be a single line"],
    [
      line.length > MAX_LENGTH,
      `entry is ${line.length} characters, over the ${MAX_LENGTH} limit`,
    ],
    [line.includes("  "), "entry must not contain double spaces"],
    [!line.includes("for guests"), "entry must keep the guests rule"],
    [!/\d+ plates/.test(line), "entry must keep the counted plates"],
    [!line.endsWith("."), "entry must end as one finished sentence"],
  ];
  for (const [violated, reason] of rules) {
    if (violated) fail(reason);
  }
}

validate(ENTRY);

// The validated line is written verbatim — no trailing newline, no edits.
const OUTPUT_FILE = "entry.txt";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, OUTPUT_FILE);
writeFileSync(outPath, ENTRY, "utf8");

// Re-read and re-validate byte for byte, so what was judged is what was checked.
const written = readFileSync(outPath, "utf8");
validate(written);
if (written !== ENTRY) fail("written entry differs from the validated line");
