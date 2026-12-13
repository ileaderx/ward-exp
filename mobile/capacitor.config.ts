import type { CapacitorConfig } from "@capacitor/cli";

// The app is the live website (Next.js on Vercel). This shell opens it full
// screen and adds the native parts: share sheet, Face ID / fingerprint lock,
// haptics, splash screen and an offline page.
// If the address changes, update www/offline.html and www/index.html too.
const APP_URL = "https://ward-exp.ship2bro.com";

const config: CapacitorConfig = {
  appId: "com.ship2bro.wardexp",
  appName: "مصاريفي",
  webDir: "www",
  appendUserAgent: "WardExpApp/1.0",
  server: {
    url: APP_URL,
    // Shown when the site can't be reached (no internet, server down).
    errorPath: "offline.html",
  },
  ios: {
    contentInset: "never",
    allowsLinkPreview: false,
  },
  plugins: {
    SplashScreen: {
      // The website hides it as soon as it has loaded; this is only the upper limit.
      launchShowDuration: 4000,
      launchAutoHide: true,
      launchFadeOutDuration: 250,
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
    SystemBars: {
      // The site uses viewport-fit=cover and env(safe-area-inset-*), like on iPhone.
      insetsHandling: "native",
      initialViewportFitValueHint: "cover",
    },
  },
};

export default config;
