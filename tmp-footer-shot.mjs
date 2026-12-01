import fs from "node:fs";
import { spawn } from "node:child_process";

const PROFILE_DIR = "C:/Users/USER/AppData/Local/Temp/opencode/chrome-footer-profile";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

fs.rmSync(PROFILE_DIR, { recursive: true, force: true });

const chrome = spawn(
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  [
    "--headless=new",
    "--remote-debugging-port=9226",
    `--user-data-dir=${PROFILE_DIR}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--window-size=1440,900",
    "about:blank",
  ],
  { stdio: "ignore" }
);

let targets = null;
for (let attempt = 0; attempt < 40; attempt += 1) {
  try {
    targets = await fetch("http://localhost:9226/json/list").then((res) => res.json());
    break;
  } catch {
    await sleep(250);
  }
}
if (!targets) throw new Error("Chrome DevTools did not start");
const page = targets.find((target) => target.type === "page");
if (!page) throw new Error("No Chrome page target found");

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const errors = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.method === "Runtime.exceptionThrown") {
    errors.push(
      message.params.exceptionDetails?.exception?.description ??
        message.params.exceptionDetails?.text
    );
  }
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");

const sizes = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1000 },
  { name: "mobile", width: 390, height: 900 },
];

for (const size of sizes) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: size.width,
    height: size.height,
    deviceScaleFactor: 1,
    mobile: size.width < 640,
  });
  await send("Page.navigate", { url: "http://localhost:3000/" });
  await sleep(1800);
  await send("Runtime.evaluate", {
    expression:
      '(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, document.body.scrollHeight); })()',
    returnByValue: true,
  });
  await sleep(600);

  const footerText = await send("Runtime.evaluate", {
    expression: 'document.querySelector("footer").innerText',
    returnByValue: true,
  });
  if (size.name === "desktop") console.log(footerText.result?.value);

  const shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(
    `C:/Users/USER/AppData/Local/Temp/opencode/footer-${size.name}.png`,
    Buffer.from(shot.data, "base64")
  );
}

console.log("errors:", errors);
socket.close();
chrome.kill();
