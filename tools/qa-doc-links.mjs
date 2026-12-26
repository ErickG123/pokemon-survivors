import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const skip = new Set([".git","node_modules",".cache",".tools","dist","coverage"]);
function walk(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => {
    const p=path.join(dir,e.name);
    return e.isDirectory() ? (skip.has(e.name)?[]:walk(p)) : [p];
  });
}
const files = [...walk(path.join(root,"docs")), ...walk(path.join(root,".agents")), path.join(root,"AGENTS.md"), path.join(root,"README.md")].filter(p=>p.endsWith(".md"));
const broken=[];
for (const f of files) {
  const content=fs.readFileSync(f,"utf8").replace(/^\x60{3}[^\n]*\n[\s\S]*?^\x60{3}[^\n]*$/gm,"");
  const re=/!?\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+["'][^\n]*?["'])?\s*\)/g;
  for (const m of content.matchAll(re)) {
    const target=m[1]??m[2];
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target)) continue;
    const clean=target.split(/[?#]/)[0];
    if (!clean) continue;
    let decoded; try { decoded=decodeURIComponent(clean); } catch { decoded=clean; }
    const dest=path.resolve(path.dirname(f),decoded);
    if (!fs.existsSync(dest)) broken.push({file:path.relative(root,f).replaceAll("\\","/"),target});
  }
}
for (const b of broken) console.error(b.file+" -> "+b.target);
console.log(files.length+" Markdown files checked; "+broken.length+" missing relative targets.");
if (broken.length) process.exitCode=1;
