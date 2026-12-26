import { readFile, mkdir, access, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import path from "node:path";
const cfg = JSON.parse(
  await readFile(new URL("./config.json", import.meta.url), "utf8"),
);
export function run(bin, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: "inherit", ...options });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Processo excedeu o tempo limite"));
    }, 1800000);
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error("Processo terminou com código " + code));
    });
  });
}
export async function executable() {
  if (process.env.BLENDER_EXECUTABLE) return process.env.BLENDER_EXECUTABLE;
  const bin = path.resolve(
    ".tools/blender",
    cfg.version,
    "blender-" + cfg.version + "-windows-x64",
    "blender.exe",
  );
  try {
    await access(bin);
    return bin;
  } catch {
    throw new Error(
      "Execute pnpm blender:setup ou configure BLENDER_EXECUTABLE",
    );
  }
}
export async function setup() {
  if (process.env.BLENDER_EXECUTABLE) {
    await run(process.env.BLENDER_EXECUTABLE, ["--version"]);
    return;
  }
  if (process.platform !== "win32" || process.arch !== "x64")
    throw new Error(
      "Bootstrap portátil fixado para Windows x64. Configure BLENDER_EXECUTABLE nesta plataforma.",
    );
  try {
    const bin = await executable();
    await run(bin, ["--version"]);
    return;
  } catch (e) {
    if (!String(e).includes("Execute pnpm")) throw e;
  }
  const dir = path.resolve(".tools/blender", cfg.version);
  await mkdir(dir, { recursive: true });
  const name = "blender-" + cfg.version + "-windows-x64.zip";
  const response = await fetch(cfg.baseUrl + "/" + name, {
    signal: AbortSignal.timeout(1800000),
  });
  if (!response.ok) throw new Error("Download HTTP " + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== cfg.sha256)
    throw new Error("SHA256 inválido");
  const zip = path.join(dir, name);
  await writeFile(zip, bytes);
  await run("tar", ["-xf", zip, "-C", dir]);
  await run(await executable(), ["--version"]);
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"))
) {
  if (process.argv[2] === "setup") await setup();
  else if (process.argv[2] === "doctor") {
    const bin = await executable();
    await run(bin, ["--version"]);
    await run(bin, [
      "--background",
      "--factory-startup",
      "--disable-autoexec",
      "--python-exit-code",
      "1",
      "--python-expr",
      "import bpy,sys; print('BPY',bpy.app.version_string,'PYTHON',sys.version); print('GLTF',hasattr(bpy.ops.export_scene,'gltf'))",
    ]);
  }
}
