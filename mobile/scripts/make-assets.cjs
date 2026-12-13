// Draws the source images for `npm run assets` (icons and splash screens) from
// the same artwork as the website icon (src/components/AppIcon.tsx).
// Run: node scripts/make-assets.cjs   (needs Playwright)
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.join(__dirname, "..", "assets");
const GRADIENT = "linear-gradient(135deg, #6366f1 0%, #4338ca 60%, #312e81 100%)";

// The white card with a bar, a line and a green dot, sized for an icon of `size` px.
function glyph(size) {
  return `
    <div style="width:${size * 0.56}px;height:${size * 0.42}px;display:flex;flex-direction:column;justify-content:space-between;
                padding:${size * 0.06}px;border-radius:${size * 0.08}px;background:rgba(255,255,255,0.95);box-sizing:border-box">
      <div style="height:${size * 0.05}px;width:60%;border-radius:${size}px;background:#4f46e5"></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div style="height:${size * 0.04}px;width:35%;border-radius:${size}px;background:#c7d2fe"></div>
        <div style="height:${size * 0.1}px;width:${size * 0.1}px;border-radius:${size}px;background:#10b981"></div>
      </div>
    </div>`;
}

function page(canvas, background, inner) {
  return `<!doctype html><html><body style="margin:0;width:${canvas}px;height:${canvas}px;background:${background};
          display:flex;align-items:center;justify-content:center;overflow:hidden">${inner}</body></html>`;
}

const SPLASH = 2732;
const SPLASH_ICON = 520;
const splashIcon = `<div style="width:${SPLASH_ICON}px;height:${SPLASH_ICON}px;border-radius:${SPLASH_ICON * 0.22}px;background:${GRADIENT};
  display:flex;align-items:center;justify-content:center;box-shadow:0 30px 80px rgba(79,70,229,0.28)">${glyph(SPLASH_ICON)}</div>`;

const images = [
  // Square, no transparency: the App Store rejects icons with an alpha channel.
  { file: "icon-only.png", canvas: 1024, html: page(1024, GRADIENT, glyph(1024)) },
  // Android adaptive icon layers. capacitor-assets insets them by 16.7%, so the
  // glyph keeps the same proportions as above and stays inside the safe zone.
  { file: "icon-foreground.png", canvas: 1024, html: page(1024, "transparent", glyph(1024)), transparent: true },
  { file: "icon-background.png", canvas: 1024, html: page(1024, GRADIENT, "") },
  { file: "splash.png", canvas: SPLASH, html: page(SPLASH, "#f5f6fa", splashIcon) },
  { file: "splash-dark.png", canvas: SPLASH, html: page(SPLASH, "#0b0c10", splashIcon) },
];

(async () => {
  const browser = await chromium.launch();
  for (const img of images) {
    const page = await browser.newPage({ viewport: { width: img.canvas, height: img.canvas } });
    await page.setContent(img.html);
    await page.screenshot({ path: path.join(OUT, img.file), omitBackground: Boolean(img.transparent) });
    await page.close();
    console.log("wrote", img.file);
  }
  await browser.close();
})();
