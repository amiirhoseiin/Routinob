import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const serviceDirectory = join(
  repositoryRoot,
  "services",
  "hair-assessment-ai",
);
const virtualEnvironmentPython =
  process.platform === "win32"
    ? join(serviceDirectory, ".venv", "Scripts", "python.exe")
    : join(serviceDirectory, ".venv", "bin", "python");
const pythonExecutable = existsSync(virtualEnvironmentPython)
  ? virtualEnvironmentPython
  : process.platform === "win32"
    ? "python"
    : "python3";
const environmentFile = join(repositoryRoot, ".env");

if (existsSync(environmentFile)) {
  process.loadEnvFile(environmentFile);
}

const configuredPort = process.env.HAIR_AI_PORT?.trim() || "8011";
const port = Number(configuredPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("HAIR_AI_PORT must be a whole number from 1 through 65535.");
  process.exit(1);
}

const args = [
  "-m",
  "uvicorn",
  "app.main:app",
  "--app-dir",
  serviceDirectory,
  "--port",
  String(port),
];

if (process.env.HAIR_AI_RELOAD?.trim().toLowerCase() === "true") {
  args.push("--reload");
}

if (existsSync(environmentFile)) {
  args.push("--env-file", environmentFile);
}

const child = spawn(pythonExecutable, args, {
  cwd: repositoryRoot,
  env: process.env,
  stdio: "inherit",
});

child.once("error", (error) => {
  console.error(
    `Could not start the Python AI service with ${pythonExecutable}: ${error.message}`,
  );
  process.exitCode = 1;
});

child.once("exit", (code) => {
  process.exitCode = code ?? 1;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (!child.killed) child.kill(signal);
  });
}
