# Electron Fullscreen Link Opener

This project is a minimal Electron app that opens a specified URL in a fullscreen window.

How it works
- `main.js` creates a fullscreen BrowserWindow and loads `TARGET_URL` environment variable or a default URL.

Quick start

1. Install dependencies:

```bash
npm install --save-dev electron@latest
```

2. Run the app (macOS/Linux zsh):

```bash
# open the default (https://example.com)
npm start

# or open a specific URL
TARGET_URL="https://github.com" npm start
```

Notes
- You can set `ELECTRON_DEBUG=1` to open DevTools automatically:

```bash
TARGET_URL="https://example.com" ELECTRON_DEBUG=1 npm start
```

- The `start` script runs `electron .` so make sure `electron` is installed locally or globally.

Icon
- The app prefers `assets/icon.png` and falls back to `assets/icon.ico` if PNG is missing. For Windows, providing an `.ico` is still recommended, but `png` will be accepted and converted during packaging in most cases.

Packaging
- When you build a distributable (e.g. with `electron-builder` or `electron-forge`), configure the packager to use your icon file so the final `.app`/`.exe` contains the right icon.

Build a Windows .exe

1) Install `electron-builder` (local dev dependency):

```bash
# macOS/Linux (zsh)
npm install --save-dev electron-builder
```

2) Build for Windows (create installer and portable):

```bash
# Build Windows artifacts (nsis installer and portable exe)
npm run dist
```

Notes / platform caveats
- Building a Windows `.exe` on macOS is possible but may require additional native tools. `electron-builder` can produce Windows installers (NSIS) but on macOS you typically need `wine` to create NSIS-based installers locally. For reliability, build on Windows (or CI with Windows runners) or use GitHub Actions / AppVeyor to produce Windows artifacts.
- Ensure `assets/icon.ico` exists (you already have it). `electron-builder` will embed that icon into the Windows executable/installer if referenced in the `build.win.icon` setting in `package.json`.
- If you want a standalone installer for macOS, provide an `.icns` file and configure the `build.mac.icon` setting.


CI example (recommended): Use GitHub Actions with a `windows-latest` runner and run `npm ci` then `npm run dist` to produce Windows artifacts without installing Wine locally.

Minimizing build size
- Electron apps bundle Chromium and Node, so even minimal apps are tens of megabytes. To reduce the final artifact size modestly:
	- `asar` packaging is enabled to bundle app files into a single archive.
	- `compression: "maximum"` is set for stronger compression.
	- Remove large dev files and assets from the packaged `files` list when possible.
	- Use the `portable` target instead of a full installer if you want a single executable.

Even with these settings expect artifacts in the ~50–120 MB range. If you need a much smaller footprint, consider building a native WebView-based wrapper (for example, a tiny WebView2 app in C#) instead of Electron.
