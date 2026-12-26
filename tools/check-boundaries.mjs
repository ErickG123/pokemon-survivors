import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = process.cwd();

function listTsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === "dist") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...listTsFiles(full));
    else if (/\.(ts|tsx)$/.test(entry)) out.push(full);
  }
  return out;
}

const rules = {
  "packages/game-content": {
    forbidden: [
      /from\s+["'].*game-core/,
      /from\s+["'].*renderer/,
      /from\s+["'].*contracts/,
      /from\s+["'].*apps\//,
      /from\s+["'](react|@babylonjs|fastify|pg|ws)/,
    ],
  },
  "packages/contracts": {
    forbidden: [
      /from\s+["'].*game-core/,
      /from\s+["'].*renderer/,
      /from\s+["'].*apps\//,
      /from\s+["'](react|@babylonjs|fastify|pg|ws)/,
    ],
  },
  "packages/game-core": {
    forbidden: [
      /from\s+["'].*renderer/,
      /from\s+["'].*apps\//,
      /from\s+["'](react|react-dom|@babylonjs|fastify|pg|ws)/,
      /\b(window|document|localStorage|indexedDB)\b/,
    ],
  },
  "packages/renderer": {
    forbidden: [
      /from\s+["'].*apps\//,
      /from\s+["'](react|react-dom|fastify|pg|ws)/,
    ],
  },
  "apps/api": {
    forbidden: [
      /from\s+["'].*renderer/,
      /from\s+["'].*apps\/web\/src\/.*\.(ts|tsx)/,
      /from\s+["'](react|react-dom|@babylonjs)/,
    ],
  },
};

const violations = [];
for (const [pkg, rule] of Object.entries(rules)) {
  const dir = resolve(root, pkg, "src");
  for (const file of listTsFiles(dir)) {
    const content = readFileSync(file, "utf8");
    const rel = relative(root, file).replaceAll("\\", "/");
    for (const pattern of rule.forbidden) {
      if (pattern.test(content)) {
        violations.push(`${rel}: forbidden match ${pattern}`);
      }
    }
  }
}

if (violations.length) {
  console.error("Boundary violations found:\n" + violations.join("\n"));
  process.exit(1);
}

console.log("Architecture boundaries verified: 0 violations.");
