// Fastest CSV Dedupe Sprint in Node. handwritten dec17
// Reads a CSV file from /input/<id>.in (writing /output/<id>.out)
// when input files exist, else stdin -> stdout. The header is printed
// once unchanged; exact duplicate data rows are removed keeping the
// first occurrence in original order, rows compared as whole lines, a
// single trailing empty line ignored, every output line newline-ended.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function dedupe(text) {
  if (text === "") return "";
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  if (lines.length === 0) return "";
  const seen = new Set();
  const out = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!seen.has(line)) {
      seen.add(line);
      out.push(line);
    }
  }
  return out.join("\n") + "\n";
}

const inputs = existsSync("/input")
  ? readdirSync("/input").filter((name) => name.endsWith(".in")).sort()
  : [];

if (inputs.length > 0) {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  for (const name of inputs) {
    const raw = readFileSync(join("/input", name), "utf8");
    writeFileSync(join(outDir, name.slice(0, -3) + ".out"), dedupe(raw));
  }
} else {
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => { raw += chunk; });
  process.stdin.on("end", () => { process.stdout.write(dedupe(raw)); });
}
