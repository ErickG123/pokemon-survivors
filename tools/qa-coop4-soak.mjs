import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";

const targetMinutes = Number(process.env.SOAK_MINUTES || "90");
const deadline = Date.now() + targetMinutes * 60_000;
const rounds = [];
let round = 0;

function runCoop4() {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn("node", ["tools/qa-coop4.mjs"], {
      stdio: "inherit",
      shell: false,
    });
    child.on("close", (code) => {
      resolve({
        round: ++round,
        exitCode: code ?? 1,
        durationMs: Date.now() - started,
        finishedAt: new Date().toISOString(),
      });
    });
  });
}

while (Date.now() < deadline) {
  const res = await runCoop4();
  rounds.push(res);
  if (res.exitCode !== 0) break;
}

const report = {
  targetMinutes,
  roundsExecuted: rounds.length,
  allPassed: rounds.length > 0 && rounds.every((r) => r.exitCode === 0),
  rounds,
};

await writeFile(
  "docs/qa/v6.1/coop4-soak-report.json",
  JSON.stringify(report, null, 2),
);

if (!report.allPassed) process.exit(1);
