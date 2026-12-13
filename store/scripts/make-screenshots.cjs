// Store screenshots and Google Play graphics, at the sizes each store asks for.
// Needs the site running (npm run build && npm run start) with the demo account
// from seed-demo.mjs, and Playwright:
//
//   BASE_URL=http://localhost:3000 DEMO_EMAIL=... DEMO_PASSWORD=... node store/scripts/make-screenshots.cjs
const fs = require("fs");
const path = require("path");
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const { DEMO_EMAIL, DEMO_PASSWORD } = process.env;
if (!DEMO_EMAIL || !DEMO_PASSWORD) {
  console.error("Set DEMO_EMAIL and DEMO_PASSWORD (see seed-demo.mjs).");
  process.exit(1);
}
const STORE = path.join(__dirname, "..");
const RAW = path.join(STORE, ".raw");

// Pixel sizes: App Store 6.9" iPhone (1290×2796) and 13" iPad (2048×2732),
// Google Play phone (1080×1920, no more than 2:1).
const TARGETS = [
  {
    dir: "iphone-6.9",
    size: [1290, 2796],
    context: { ...(devices["iPhone 15 Pro Max"] ?? devices["iPhone 14 Pro Max"]), viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 },
    biometry: 2, // Face ID
    lockCaption: ["بياناتك في أمان", "قفل التطبيق بـ Face ID"],
    text: { title: 84, subtitle: 48 },
  },
  {
    dir: "ipad-13",
    size: [2048, 2732],
    context: { ...devices["iPad Pro 11"], viewport: { width: 1024, height: 1366 }, deviceScaleFactor: 2 },
    biometry: 2,
    lockCaption: ["بياناتك في أمان", "قفل التطبيق بـ Face ID"],
    text: { title: 104, subtitle: 58 },
  },
  {
    dir: "android-phone",
    size: [1080, 1920],
    context: { ...devices["Pixel 7"], viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 },
    biometry: 3, // fingerprint
    lockCaption: ["بياناتك في أمان", "قفل التطبيق بالبصمة"],
    text: { title: 70, subtitle: 40 },
  },
];

// What the iPhone/Android shell injects, so pages show as they do in the app.
const appShell = (biometry) => {
  window.androidBridge = {};
  const methods = {
    SplashScreen: ["hide"],
    Haptics: ["impact", "notification"],
    NativeBiometric: ["isAvailable", "verifyIdentity"],
    Filesystem: ["writeFile"],
    Share: ["share"],
  };
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    PluginHeaders: Object.entries(methods).map(([name, ms]) => ({ name, methods: ms.map((m) => ({ name: m, rtype: "promise" })) })),
    nativePromise: async (plugin, method) =>
      plugin === "NativeBiometric" && method === "isAvailable" ? { isAvailable: true, biometryType: biometry } : {},
  };
};

const SHOTS = [
  { file: "01-dashboard", caption: ["مصاريفك وديونك في مكان واحد", "لوحة واضحة تعرف منها أين تذهب أموالك"], go: (p) => p.goto(BASE + "/dashboard") },
  {
    file: "02-add-expense",
    caption: ["سجّل مصروفك في ثوانٍ", "اختر الفئة واكتب المبلغ، وانتهى"],
    go: async (p) => {
      await p.goto(BASE + "/expenses");
      await p.locator('button[aria-label="إضافة مصروف"]:visible, button:has-text("إضافة مصروف"):visible').first().click();
      await p.fill("input[name=amount]", "12.500");
      await p.locator('form button:has-text("طعام")').first().click();
      await p.fill("input[name=note]", "غداء العمل");
      await p.locator("input[name=note]").blur();
    },
  },
  { file: "03-debts", caption: ["تابع ديونك بسهولة", "لمن لك ومن عليك، في قائمة واحدة"], go: (p) => p.goto(BASE + "/debts") },
  {
    file: "04-person",
    caption: ["كل دفعة محسوبة", "سجّل الدفعات واعرف المتبقي ومواعيد السداد"],
    go: (p) => p.goto(BASE + "/debts/" + encodeURIComponent("خالد")),
  },
  { file: "05-reports", caption: ["تقارير واضحة", "حسب الأيام والفئات، مع تصدير إلى Excel"], go: (p) => p.goto(BASE + "/reports") },
  {
    file: "06-app-lock",
    lock: true,
    go: async (p) => {
      await p.evaluate(() => localStorage.setItem("wardexp:app-lock", "1"));
      await p.goto(BASE + "/account");
      await p.getByText("مقفل").waitFor({ state: "detached" }).catch(() => {});
    },
  },
  { file: "07-dark-mode", dark: true, caption: ["مريح للعين ليلاً", "يتبع الوضع الداكن في جهازك"], go: (p) => p.goto(BASE + "/dashboard") },
];

async function settle(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
}

async function signIn(page) {
  await page.goto(BASE + "/login");
  await page.fill("input[name=email]", DEMO_EMAIL);
  await page.fill("input[name=password]", DEMO_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL("**/dashboard", { waitUntil: "commit" });
}

// The site's own font, so captions match the app.
async function fontSetup(page) {
  await page.goto(BASE + "/privacy");
  await settle(page);
  return page.evaluate(() => ({
    family: getComputedStyle(document.body).fontFamily,
    sheets: [...document.styleSheets].map((s) => s.href).filter(Boolean),
  }));
}

function frame({ W, H, image, title, subtitle, font, text, dark }) {
  const bezel = Math.round(W * 0.016);
  const background = dark
    ? "linear-gradient(165deg, #1e1b4b 0%, #0b0c10 70%)"
    : "linear-gradient(165deg, #6366f1 0%, #4338ca 55%, #312e81 100%)";
  return `<!doctype html><html dir="rtl"><head><meta charset="utf-8">
    ${font.sheets.map((h) => `<link rel="stylesheet" href="${h}">`).join("")}
    <style>
      html, body { margin: 0; background: none; }
      body { width: ${W}px; height: ${H}px; overflow: hidden; display: flex; flex-direction: column; align-items: center;
             background: ${background}; font-family: ${font.family}; color: #fff; }
      .caption { flex: none; padding: ${Math.round(H * 0.05)}px ${Math.round(W * 0.07)}px 0; text-align: center; }
      .title { font-size: ${text.title}px; font-weight: 700; line-height: 1.35; }
      .subtitle { font-size: ${text.subtitle}px; font-weight: 500; opacity: .85; margin-top: ${Math.round(text.subtitle * 0.35)}px; line-height: 1.5; }
      .stage { flex: 1; min-height: 0; width: 100%; box-sizing: border-box; display: flex; justify-content: center;
               padding: ${Math.round(H * 0.035)}px 0 ${Math.round(H * 0.045)}px; }
      .device { height: 100%; aspect-ratio: ${W} / ${H}; box-sizing: border-box; border: ${bezel}px solid #0f0f14;
                border-radius: ${Math.round(W * 0.07)}px; overflow: hidden; background: #000;
                box-shadow: 0 ${Math.round(W * 0.03)}px ${Math.round(W * 0.08)}px rgba(0,0,0,.35); }
      .device img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
    </style></head><body>
      <div class="caption"><div class="title">${title}</div><div class="subtitle">${subtitle}</div></div>
      <div class="stage"><div class="device"><img src="${image}"></div></div>
    </body></html>`;
}

async function render(browser, html, [W, H], out) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  // Screenshots as high-quality JPEG (both stores accept it, a fifth of the size); graphics as PNG.
  const jpeg = out.endsWith(".jpg");
  await page.screenshot({ path: out, type: jpeg ? "jpeg" : "png", ...(jpeg ? { quality: 92 } : {}) });
  await page.close();
}

(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch();
  const fontPage = await browser.newPage();
  const font = await fontSetup(fontPage);
  await fontPage.close();

  for (const target of TARGETS) {
    const outDir = path.join(STORE, "screenshots", target.dir);
    fs.mkdirSync(outDir, { recursive: true });
    for (const shot of SHOTS) {
      const context = await browser.newContext({ ...target.context, colorScheme: shot.dark ? "dark" : "light", locale: "ar-KW" });
      await context.addInitScript(appShell, target.biometry);
      const page = await context.newPage();
      await signIn(page);
      await shot.go(page);
      await settle(page);
      const raw = path.join(RAW, `${target.dir}-${shot.file}.png`);
      await page.screenshot({ path: raw });
      await context.close();

      const [title, subtitle] = shot.lock ? target.lockCaption : shot.caption;
      const image = "data:image/png;base64," + fs.readFileSync(raw).toString("base64");
      const W = target.size[0];
      const H = target.size[1];
      await render(browser, frame({ W, H, image, title, subtitle, font, text: target.text, dark: shot.dark }), target.size, path.join(outDir, `${shot.file}.jpg`));
      console.log("wrote", `${target.dir}/${shot.file}.jpg`);
    }
  }

  // Google Play: 1024×500 feature graphic and 512×512 icon.
  const graphics = path.join(STORE, "graphics");
  fs.mkdirSync(graphics, { recursive: true });
  const icon = "data:image/png;base64," + fs.readFileSync(path.join(STORE, "..", "mobile", "assets", "icon-only.png")).toString("base64");
  const phone = "data:image/png;base64," + fs.readFileSync(path.join(RAW, "android-phone-01-dashboard.png")).toString("base64");
  await render(
    browser,
    `<!doctype html><html dir="rtl"><head><meta charset="utf-8">${font.sheets.map((h) => `<link rel="stylesheet" href="${h}">`).join("")}
    <style>html,body{margin:0;background:none}
      body{width:1024px;height:500px;overflow:hidden;position:relative;font-family:${font.family};color:#fff;
           background:linear-gradient(135deg,#6366f1 0%,#4338ca 55%,#312e81 100%)}
      .text{position:absolute;right:72px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:18px;width:520px}
      .row{display:flex;align-items:center;gap:22px}
      .icon{width:104px;height:104px;border-radius:24px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.25)}
      .icon img{width:100%;height:100%;display:block}
      .name{font-size:76px;font-weight:700;line-height:1.2}
      .tag{font-size:34px;font-weight:500;opacity:.9;line-height:1.5}
      .phone{position:absolute;left:96px;top:56px;width:300px;height:533px;border:10px solid #0f0f14;border-radius:44px;overflow:hidden;
             box-shadow:0 20px 60px rgba(0,0,0,.35);transform:rotate(-4deg);background:#000}
      .phone img{width:100%;display:block}</style></head><body>
      <div class="text"><div class="row"><div class="icon"><img src="${icon}"></div><div class="name">مصاريفي</div></div>
      <div class="tag">مصاريفك اليومية وديونك في مكان واحد، مع تقارير واضحة</div></div>
      <div class="phone"><img src="${phone}"></div></body></html>`,
    [1024, 500],
    path.join(graphics, "feature-graphic-1024x500.png"),
  );
  await render(
    browser,
    `<!doctype html><html><body style="margin:0;width:512px;height:512px;overflow:hidden"><img src="${icon}" style="width:512px;height:512px;display:block"></body></html>`,
    [512, 512],
    path.join(graphics, "play-icon-512.png"),
  );
  console.log("wrote graphics");
  await browser.close();
  fs.rmSync(RAW, { recursive: true, force: true });
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
