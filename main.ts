import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
const input = readFileSync(`${inputDir}/${inputName}`);
const outputName = inputName.replace(/\.in$/, ".out");

// One field count per line, by the brief's scanner: a double-quote toggles
// the in-quotes flag wherever it stands, except that a doubled double-quote
// inside quotes is one literal quote and leaves the flag on; a comma counts
// only while the flag is off. The count is one more than the outside-quote
// commas, so an empty line has one field. Only the bytes , and " mean
// anything, and neither occurs inside a multi-byte UTF-8 sequence, so
// scanning raw bytes is exact. A line ends at LF and nowhere else, and the
// flag resets at each new line.
const answers = [];
let fields = 1;
let inQuotes = false;

for (let i = 0; i < input.length; i++) {
  const byte = input[i];
  if (byte === 10) {
    answers.push(fields);
    fields = 1;
    inQuotes = false;
  } else if (byte === 34) {
    if (inQuotes && input[i + 1] === 34) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === 44 && !inQuotes) {
    fields++;
  }
}

writeFileSync(`${outputDir}/${outputName}`, answers.join("\n") + "\n");
