import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { inspect } from "node:util";
import { check, messageOf } from "./run.ts";

const [mode, stage, file, target, ...options] = process.argv.slice(2);
const loadView = async (view?: string) => view ? import(pathToFileURL(path.resolve(view)).href) : {};

async function run() {
  if (mode === "lean") {
    const [tactics, viewFile] = options;
    const { checkLeanView } = await import("./lean/frontends/view.ts");
    const { compileLean } = await import("./lean/pipeline.ts");
    const { extractFacts } = await import("./lean/run.ts");
    const view = checkLeanView(await loadView(viewFile), inspect);
    const facts = await extractFacts({ file, theorem: target });
    return compileLean(facts, { view, tactics: tactics === "1" });
  }
  const { checkView } = await import("./frontends/view.ts");
  const { compile } = await import("./pipeline.ts");
  const view = checkView(await loadView(options[0]), inspect);
  return compile(await check(file, target), view);
}

try {
  const { files, exit } = await run();
  const draft = path.join(stage, "draft");
  fs.mkdirSync(draft);
  for (const [name, content] of files) {
    const fd = fs.openSync(path.join(draft, name), "wx");
    try {
      const parts = typeof content === "string" ? [content] : content;
      for (const part of parts)
        fs.writeSync(fd, typeof part === "string" ? Buffer.from(part) : part);
      fs.writeSync(fd, "\n");
    } finally {
      fs.closeSync(fd);
    }
  }
  fs.renameSync(draft, path.join(stage, "done"));
  process.exit(exit);
} catch (error) {
  console.error(messageOf(error));
  process.exit(2);
}
