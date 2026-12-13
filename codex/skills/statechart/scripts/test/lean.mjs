#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const [flag, , , output] = process.argv.slice(2);
if (flag === "--version") {
  console.log("Lean (version 4.34.1, test fixture)");
} else if (process.env.LEAN_PID_FILE) {
  fs.writeFileSync(process.env.LEAN_PID_FILE, String(process.pid));
  setInterval(() => {}, 1000);
} else {
  const facts = fs.readFileSync(path.join(process.env.LEAN_FIXTURE, "facts.json"), "utf8");
  fs.writeFileSync(output, JSON.stringify(JSON.parse(facts)) + "\n");
}
