import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const label = process.argv[2] || "current";
if (!/^[a-z0-9-]+$/.test(label)) throw Error("Rótulo inválido");
const dir = "docs/qa/evidence/v2-hud-" + label;
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless:true, args:["--use-angle=swiftshader","--enable-webgl"] });
const page = await browser.newPage({ viewport:{width:1366,height:768} });
const errors = [];
page.on("pageerror", e=>errors.push(e.message));
try {
  await page.goto(process.env.QA_URL || "http://127.0.0.1:5173");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button",{name:"Iniciar expedição"}).click();
  await page.screenshot({path:dir+"/preparation-1366.png"});
  await page.getByRole("button",{name:"Fuecoco"}).click();
  await page.getByRole("button",{name:/Partir para a Floresta/}).click();
  await page.getByText("Pesquisa na floresta").waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({path:dir+"/exploration-1366.png"});
  await page.keyboard.down("KeyW"); await page.waitForTimeout(600); await page.keyboard.up("KeyW");
  await page.keyboard.press("Digit1");
  await page.screenshot({path:dir+"/combat-1366.png"});
  for (const [width,height] of [[1920,1080],[1024,720]]) {
    await page.setViewportSize({width,height});
    await page.screenshot({path:dir+"/game-"+width+".png"});
  }
  await page.keyboard.press("Escape");
  await page.screenshot({path:dir+"/pause.png"});
  const state=await page.evaluate(()=>({dpr:window.devicePixelRatio,run:window.__expeditionsDebug?.state()}));
  await writeFile(dir+"/observations.json",JSON.stringify({browser:browser.version(),renderer:"SwiftShader",seed:state.run?.world.seed,tick:state.run?.tick,dpr:state.dpr,errors},null,2));
  if(errors.length) throw Error(errors.join(";"));
} finally { await browser.close(); }
