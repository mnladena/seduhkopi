// Run after npm run build. Chrome and Node 22+, no test framework or remote origin.
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const chromePath =
  process.env.CHROME_PATH ||
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : "google-chrome");
const installTest = process.argv.includes("--install");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "seduh-pwa-"));
const shots = process.argv.includes("--capture")
  ? "docs/screenshots/phase8b"
  : profile;
fs.mkdirSync(shots, { recursive: true });
const digest = (b) => createHash("sha256").update(b).digest("base64");
const html = fs.readFileSync("dist/index.html");
const worker = fs.readFileSync("dist/sw.js", "utf8");
let version = 0,
  disconnected = false,
  broken = false;
const requests = [];
const server = http.createServer((req, res) => {
  if (disconnected) {
    req.socket.destroy();
    return;
  }
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = pathname === "/" ? "/index.html" : pathname;
  const p = path.resolve("dist", "." + file);
  if (
    !p.startsWith(path.resolve("dist") + path.sep) ||
    !fs.existsSync(p) ||
    !fs.statSync(p).isFile() ||
    (broken && file === "/assets/logo.svg")
  ) {
    res.writeHead(404).end();
    return;
  }
  let body = fs.readFileSync(p);
  if (version) {
    const next = Buffer.concat([
      html,
      Buffer.from("<!--release " + version + "-->"),
    ]);
    if (file === "/index.html") body = next;
    if (file === "/sw.js")
      body = Buffer.from(
        worker
          .replace(
            /seduh-kopi-[a-f0-9]{16}/,
            "seduh-kopi-" + String(version).padStart(16, "0"),
          )
          .replace(digest(html), digest(next)),
      );
  }
  const zipped = gzipSync(body);
  requests.push([pathname, zipped.length]);
  res.writeHead(200, {
    "Cache-Control": "no-store",
    "Content-Encoding": "gzip",
    "Content-Type":
      {
        ".wasm": "application/wasm",
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".webmanifest": "application/manifest+json",
      }[path.extname(file)] || "application/octet-stream",
  });
  res.end(zipped);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let chrome,
  ws,
  id = 0,
  session,
  exceptions = [];
const animationRequests = [];
const pending = new Map();
function call(method, params = {}, sessionId = session) {
  return new Promise((resolve, reject) => {
    const n = ++id;
    const timer = setTimeout(() => {
      pending.delete(n);
      reject(Error("Timeout " + method));
    }, 20000);
    pending.set(n, (m) => {
      clearTimeout(timer);
      pending.delete(n);
      if (m.error) reject(Error(method + " " + m.error.message));
      else resolve(m.result);
    });
    ws.send(
      JSON.stringify({
        id: n,
        method,
        params,
        ...(sessionId ? { sessionId } : {}),
      }),
    );
  });
}
const browser = (method, params) => call(method, params, null);
async function launch() {
  chrome = spawn(
    chromePath,
    [
      "--headless",
      "--disable-background-networking",
      "--no-first-run",
      "--no-default-browser-check",
      installTest ? "--remote-debugging-pipe" : "--remote-debugging-port=0",
      "--user-data-dir=" + profile,
    ],
    {
      windowsHide: true,
      stdio: installTest
        ? ["ignore", "ignore", "ignore", "pipe", "pipe"]
        : ["ignore", "ignore", "pipe"],
    },
  );
  if (installTest) {
    let buffer = "";
    ws = { readyState: 1, send: (data) => chrome.stdio[3].write(data + "\0") };
    chrome.stdio[4].setEncoding("utf8").on("data", (chunk) => {
      const parts = (buffer + chunk).split("\0");
      buffer = parts.pop();
      for (const data of parts) ws.onmessage({ data });
    });
  } else {
    const address = await new Promise((resolve, reject) => {
      chrome.once("error", reject);
      chrome.once("exit", (code) => reject(Error("Chrome exited " + code)));
      chrome.stderr.on("data", (data) => {
        const match = String(data).match(/DevTools listening on (ws:\/\/\S+)/);
        if (match) resolve(match[1]);
      });
    });
    ws = new WebSocket(address);
    await once(ws, "open");
  }
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) pending.get(m.id)?.(m);
    if (m.method === "Network.requestWillBeSent" && /\.riv$|rive\..*\.(?:js|wasm)$/.test(m.params.request.url))
      animationRequests.push(m.params.request.url);
    if (m.method === "Runtime.exceptionThrown")
      exceptions.push(m.params.exceptionDetails.exception?.description);
    if (m.method === "Page.javascriptDialogOpening")
      void call("Page.handleJavaScriptDialog", { accept: true }, m.sessionId);
  };
}
async function quit() {
  if (!chrome || chrome.exitCode !== null) return;
  const exited = once(chrome, "exit");
  const killer = setTimeout(() => chrome.kill(), 5000);
  try {
    if (ws?.readyState === 1) await browser("Browser.close");
    else chrome.kill();
    await exited;
  } finally {
    clearTimeout(killer);
  }
}
async function attach(targetId) {
  session = (
    await browser("Target.attachToTarget", { targetId, flatten: true })
  ).sessionId;
  await call("Runtime.enable");
  await call("Network.enable");
  await call("Page.enable");
  return { targetId, session };
}
async function network(offline) {
  await call("Network.emulateNetworkConditions", {
    offline,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
}
async function tab() {
  const page = await attach(
    (await browser("Target.createTarget", { url: "about:blank" })).targetId,
  );
  await call("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    mobile: true,
    deviceScaleFactor: 1,
  });
  if (disconnected) await network(true);
  await call("Page.navigate", { url });
  return page;
}
const close = (page) =>
  browser("Target.closeTarget", { targetId: page.targetId });
async function run(expression) {
  const r = await call("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (r.exceptionDetails)
    throw Error(r.exceptionDetails.exception?.description || expression);
  return r.result.value;
}
const game = 'document.querySelector("main")?._x_dataStack?.[0]';
async function until(test) {
  for (let i = 0; i < 150; i++) {
    if (await run(test)) return;
    await sleep(100);
  }
  throw Error(
    test + "\n" + (await run("document.body?.innerText.slice(-700)")),
  );
}
const exists = (sel) => "!!document.querySelector(" + JSON.stringify(sel) + ")";
async function click(sel) {
  await until(exists(sel + ":not(:disabled)"));
  await run("document.querySelector(" + JSON.stringify(sel) + ").click()");
  await sleep(220);
}
const home = () =>
  until(
    exists("#counter:not(:disabled)") + " && " + game + "?.screen==='home'",
  );
const ready = () => until(game + "?.pwa.state==='offlineReady'");
const back = async () => {
  await run("history.back()");
  await sleep(350);
};
async function reload() {
  await call("Page.reload");
  await sleep(900);
  await home();
}
async function shot(n) {
  await sleep(300);
  const pic = await call("Page.captureScreenshot", {
    captureBeyondViewport: true,
  });
  fs.writeFileSync(
    path.join(shots, n + ".png"),
    Buffer.from(pic.data, "base64"),
  );
}
const cacheInfo = () =>
  run(
    `(async()=>{const keys=await caches.keys(),name=keys.find(k=>k.startsWith("seduh-kopi-")),c=await caches.open(name),all=await c.keys();return [name,all.length,(await Promise.all(all.map(async k=>(await (await c.match(k)).arrayBuffer()).byteLength))).reduce((a,b)=>a+b,0)]})()`,
  );
const save = () =>
  run(
    `new Promise((resolve,reject)=>{const r=indexedDB.open("brew-bloom");r.onsuccess=()=>{const tx=r.result.transaction("save"),s=tx.objectStore("save"),items=["gold","economy","room","customers","journal"].map(k=>s.get(k));tx.oncomplete=()=>{r.result.close();resolve(items.map(q=>q.result))};tx.onabort=reject}})`,
  );
const update = () =>
  run(
    "navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)",
  );
const noRive = () => assert(!requests.some(([u]) => /rive|wasm/.test(u)));
const deadline = setTimeout(() => {
  chrome?.kill();
  process.exit(2);
}, 200000);
try {
  await launch();
  let first = await tab();
  await home();
  await ready();
  await sleep(500);
  const core = await cacheInfo();
  console.log(
    "Core",
    core,
    "server",
    requests.length,
    requests.reduce((n, x) => n + x[1], 0),
    "home",
    await run(
      '[...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")].reduce((r,e)=>[r[0]+e.encodedBodySize,r[1]+e.transferSize],[0,0])',
    ),
  );
  noRive();
  const manifest = await call("Page.getAppManifest");
  assert.equal(manifest.errors.length, 0);
  assert.equal(JSON.parse(manifest.data).id, "/");
  const eligibility = await call("Page.getInstallabilityErrors");
  console.log("Installability", eligibility.installabilityErrors);
  assert.equal(eligibility.installabilityErrors.length, 0);
  await click("summary");
  await shot("installation");
  assert.equal(
    await run(exists("#install-app")),
    await run(game + ".pwa.canInstall"),
  );
  if (installTest) {
    let installed = false;
    try {
      await browser("PWA.install", {
        manifestId: url,
        installUrlOrBundleUrl: url,
      });
      installed = true;
      await browser("PWA.changeAppUserSettings", {
        manifestId: url,
        displayMode: "standalone",
      });
      console.log("Install event detected", await run(game + ".pwa.installed"));
      await sleep(1000);
      disconnected = true;
      await close(first);
      await sleep(400);
      const win = await browser("PWA.launch", { manifestId: url });
      await sleep(1000);
      const pages = (await browser("Target.getTargets")).targetInfos.filter(
        (t) => t.type === "page" && t.url === url,
      );
      console.log(
        "Launched",
        win,
        pages.map((t) => t.targetId),
      );
      const app = await attach(pages.at(-1)?.targetId || win.targetId);
      await home();
      await ready();
      await click("summary");
      assert.equal(await run(game + ".pwa.installed"), true);
      assert.equal(await run(exists("#install-app")), false);
      assert.equal(
        await run('matchMedia("(display-mode: standalone)").matches'),
        true,
      );
      console.log(
        "Standalone launch with origin unavailable",
        await run('matchMedia("(display-mode: standalone)").matches'),
      );
      await shot("installed");
      await close(app);
    } finally {
      session = first.session;
      disconnected = false;
      if (installed) await browser("PWA.uninstall", { manifestId: url });
    }
  } else {
    // Attempt a failed update while the original worker remains in control.
    version = 1;
    broken = true;
    await update();
    await until(game + ".pwa.updateFailed");
    assert.equal((await cacheInfo())[0], core[0]);
    console.log("Interrupted install retained original");
    broken = false;
    version = 0;
    // Corrupt and remove two cached files, then verify repair against the build hashes.
    await run(
      `(async()=>{const c=await caches.open("${core[0]}");await c.delete("/assets/shop/art.svg");await c.put("/assets/shop/cup.svg",new Response("bad"));})()`,
    );
    await run(game + ".pwa.check()");
    await until(game + ".pwa.state==='incomplete'");
    await shot("incomplete");
    // Chrome quota override affects only this temporary origin.
    const origin = new URL(url).origin;
    await call("Storage.overrideQuotaForOrigin", { origin, quotaSize: 1 });
    await run(game + ".pwa.check(true)");
    assert.equal(await run(game + ".pwa.state"), "cacheFailure");
    await shot("quota");
    console.log("Quota failure reported");
    await call("Storage.overrideQuotaForOrigin", { origin });
    await click("#repair-offline");
    await ready();
    assert.deepEqual(await cacheInfo(), core);
    // Seed gold only in this isolated profile.
    await run(
      `new Promise(resolve=>{const r=indexedDB.open("brew-bloom");r.onsuccess=()=>{const tx=r.result.transaction("save","readwrite");tx.objectStore("save").put(400,"gold");tx.oncomplete=()=>{r.result.close();resolve(true)}}})`,
    );
    // Verify a missing entry chunk shows a recovery page instead of an empty shell.
    await run(
      `(async()=>{const c=await caches.open("${core[0]}"),k=(await c.keys()).find(k=>k.url.includes("/_astro/index.")&&k.url.endsWith(".js"));await c.delete(k)})()`,
    );
    disconnected = true;
    await network(true);
    await call("Page.reload");
    await sleep(1000);
    await until('document.body?.innerText.includes("Incomplete download")');
    await shot("shell-recovery");
    disconnected = false;
    await network(false);
    await reload();
    await ready();
    await quit();
    disconnected = true;
    await launch();
    first = await tab();
    await home();
    await ready();
    await reload();
    await ready();
    await click("summary");
    await shot("offline");
    console.log("Cold restart and reload offline", await cacheInfo());
    await click("#setup");
    await click("#start");
    await until(game + ".stationReady");
    await until(game + ".seconds>0");
    await back();
    await click("dialog .danger");
    await home();
    await click("#manage");
    await click("#inventory");
    await until(exists("#inventory-title"));
    await back();
    await home();
    await click("#manage");
    await click("#market");
    const beforeBuy = await save();
    // Inject a transaction abort to check rollback and user-visible feedback.
    await run(
      '(()=>{const p=IDBObjectStore.prototype,put=p.put;p.put=function(value,key){const r=put.call(this,value,key);if(key==="gold"){p.put=put;this.transaction.abort()}return r}})()',
    );
    await click("#buy-gayo");
    await click("dialog button:last-child");
    await until(game + ".message==='saveIssue'");
    assert.deepEqual(await save(), beforeBuy);
    await click("#buy-gayo");
    await click("dialog button:last-child");
    assert.equal((await save())[0], 360);
    await back();
    await home();
    await click("#manage");
    await click("#place");
    await click("dialog button:last-child");
    await click("#place");
    assert.equal((await save())[2].placed.floor, "monstera");
    await back();
    await home();
    await click("#counter");
    await until(exists("#accept:not(:disabled)"));
    await until('document.getAnimations().some(a=>a.animationName==="blink")');
    await shot("customer");
    await click("#accept");
    await click("#start");
    await until(game + ".stationReady");
    await run(
      'document.querySelector("#pour").dispatchEvent(new KeyboardEvent("keydown",{key:" ",code:"Space",bubbles:true}))',
    );
    await until(game + ".water>0");
    await shot("brewing");
    await click("#pause");
    await sleep(250);
    const checkpoint = await save();
    assert(checkpoint[1].active.cup.water > 0);
    assert.equal(checkpoint[0], 300);
    await reload();
    await click("#counter");
    await click("#recover");
    await until(game + ".stationReady && " + game + ".paused");
    assert.equal(await run(game + ".water"), checkpoint[1].active.cup.water);
    await shot("recovery");
    console.log("Offline shops, orders and recovery OK");
    // A waiting worker must stay out of both the paused game and read-only tab.
    disconnected = false;
    await network(false);
    const second = await tab();
    await until(exists("#take"));
    session = first.session;
    version = 2;
    await update();
    await until(game + ".pwa.waiting");
    assert.equal(await run(game + ".screen"), "brewing");
    assert.deepEqual(await save(), checkpoint);
    await close(first);
    session = second.session;
    await click("#take");
    await home();
    assert(
      await run(
        "navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)",
      ),
    );
    assert.deepEqual(await save(), checkpoint);
    await click("#counter");
    await click("#recover");
    await until(game + ".stationReady");
    await back();
    await click("dialog .danger");
    await home();
    await until(game + ".pwa.waiting");
    await shot("update");
    const preserved = await save();
    disconnected = true;
    await network(true);
    await close(second);
    await sleep(1500);
    first = await tab();
    await home();
    await ready();
    const updated = await cacheInfo();
    console.log("Updated offline", updated);
    assert(updated[0].endsWith("0000000000000002"));
    assert.equal(
      await run(
        'caches.keys().then(k=>k.filter(n=>n.startsWith("seduh-kopi-")).length)',
      ),
      1,
    );
    assert.deepEqual(await save(), preserved);
    assert(
      await run(
        'document.documentElement.outerHTML.length>0 && [...document.childNodes].some(n=>n.nodeValue==="release 2")',
      ),
    );
    noRive();
    assert.deepEqual(animationRequests, []);
    for (const quality of ["low", "high"]) {
      if (quality === "high") assert.deepEqual(animationRequests, []);
      await run(
        'localStorage.setItem("seduh-kopi.settings.v1",JSON.stringify({locale:"en-US",quality:"' +
          quality +
          '"}))',
      );
      await reload();
      await ready();
      await click("#setup");
      await click("#start");
      await until(game + ".stationReady");
      assert.equal(await run(game + ".showCanvas"), false);
      await back();
      await click("dialog .danger");
      await home();
      if (quality === "high") {
        await click("summary");
        await shot("optional-offline");
      }
    }
    noRive();
    disconnected = false;
    await network(false);
    await click("#counter");
    await until(game + ".portraitReady");
    await click("#accept");
    await until(game + ".riveReady");
    await sleep(3200);
    await click("#start");
    await until(game + ".stationReady");
    assert(await run(game + ".showCanvas"));
    assert(animationRequests.some(u => u.endsWith(".wasm")));
    console.log("High warmed", await cacheInfo());
    disconnected = true;
    await network(true);
    await back();
    await click("dialog .danger");
    await home();
    await reload();
    await ready();
    await until(game + ".pwa.optional");
    await click("#setup");
    await until(game + ".riveReady");
    await sleep(3200);
    await click("#start");
    await until(game + ".stationReady");
    assert(await run(game + ".showCanvas"));
    console.log("High offline ready");
    await back();
    await click("dialog .danger");
    await home();
    const beforeReturn = await save();
    // Return to the unmodified build and verify identical optional content survives.
    version = 0;
    disconnected = false;
    await network(false);
    await update();
    await until(game + ".pwa.waiting");
    disconnected = true;
    await network(true);
    await close(first);
    await sleep(1500);
    await tab();
    await home();
    await ready();
    await until(game + ".pwa.optional");
    const warm = await cacheInfo();
    assert.equal(warm[0],core[0]);
    assert.equal(warm[1],core[1] + 5);
    assert.deepEqual(await save(), beforeReturn);
    console.log("Production warm cache", warm);
  }
  assert.deepEqual(exceptions, []);
  console.log("PASS", profile);
} finally {
  clearTimeout(deadline);
  await quit();
  server.close();
}
