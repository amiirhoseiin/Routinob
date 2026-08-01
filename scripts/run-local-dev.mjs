import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const environmentFile = join(repositoryRoot, ".env");

if (existsSync(environmentFile)) {
  process.loadEnvFile(environmentFile);
}

const configuredServiceToken =
  process.env.HAIR_AI_SERVICE_TOKEN?.trim();
const sharedEnvironment = {
  ...process.env,
  HAIR_AI_SERVICE_TOKEN:
    configuredServiceToken ||
    randomBytes(32).toString("base64url"),
};
const children = new Set();
let shuttingDown = false;

function start(label, executable, args) {
  const child = spawn(executable, args, {
    cwd: repositoryRoot,
    env: sharedEnvironment,
    stdio: "inherit",
  });
  children.add(child);

  child.once("error", (error) => {
    console.error(`[${label}] failed to start: ${error.message}`);
  });
  child.once("exit", (code) => {
    children.delete(child);
    if (shuttingDown) return;

    if (label === "web") {
      console.error(`[web] stopped with exit code ${code ?? 1}.`);
      shutdown(code ?? 1);
    } else {
      console.warn(
        `[ai] stopped with exit code ${code ?? 1}; the guided assessment remains available.`,
      );
    }
  });

  return child;
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) child.kill();
  }

  process.exitCode = exitCode;
}

console.log(
  "Starting Routinob web and the Python hair-assessment service together…",
);
console.log(
  "Free-text AI uses HAIR_AI_PROVIDER (Gemini by default); guided answers work without a provider key.",
);

start("ai", process.execPath, [
  join(repositoryRoot, "scripts", "run-hair-ai.mjs"),
]);
start("web", process.execPath, [
  join(repositoryRoot, "node_modules", "next", "dist", "bin", "next"),
  "dev",
]);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => shutdown(0));
}
