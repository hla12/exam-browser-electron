const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Simple file logger for packaged apps. Uses temp dir so it's available
// even before app.getPath('userData') is available in some cases.
const LOG_NAME = 'pip-unpad-startup.log';
const LOG_PATH_TMP = path.join(os.tmpdir(), LOG_NAME);
function appendLog(...args) {
  const txt = `[${new Date().toISOString()}] ` + args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ') + '\n';
  try {
    fs.appendFileSync(LOG_PATH_TMP, txt);
  } catch (e) {
    // swallow - logging shouldn't crash the app
  }
  try { console.log(...args); } catch (e) {}
}

// Catch uncaught errors early and write to log (helps when EXE silently exits)
process.on('uncaughtException', (err) => {
  try { appendLog('uncaughtException', err && err.stack ? err.stack : String(err)); } catch (e) {}
  try { dialog.showErrorBox('Unexpected error', String(err)); } catch (e) {}
});
process.on('unhandledRejection', (reason) => {
  try { appendLog('unhandledRejection', reason && reason.stack ? reason.stack : String(reason)); } catch (e) {}
});

function createWindow() {
  appendLog('createWindow: start');

  // Attempt to use an app icon: prefer assets/icon.png, fall back to assets/icon.ico
  let iconPath = path.join(__dirname, 'assets', 'icon.png');
  if (!fs.existsSync(iconPath)) {
    const ico = path.join(__dirname, 'assets', 'icon.ico');
    if (fs.existsSync(ico)) {
      iconPath = ico;
      appendLog('png icon not found, using ico at', iconPath);
    } else {
      appendLog('no icon found at assets/icon.png or assets/icon.ico');
      iconPath = undefined;
    }
  } else {
    appendLog('icon found at', iconPath);
  }

  // Preload path
  const preloadPath = path.join(__dirname, 'preload.js');
  if (!fs.existsSync(preloadPath)) appendLog('preload not found at', preloadPath);

  const win = new BrowserWindow({
    fullscreen: true,
    kiosk: false,
    show: false, // wait until ready-to-show
    icon: iconPath,
    autoHideMenuBar: true,
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: fs.existsSync(preloadPath) ? preloadPath : undefined
    }
  });

  // Use TARGET_URL env var if set, otherwise open example.com
  const target = process.env.TARGET_URL || 'https://tka.pipunpad.id/';
  appendLog('loading url', target);

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    appendLog('did-fail-load', { errorCode, errorDescription, validatedURL, isMainFrame });
    try {
      dialog.showErrorBox('Load error', `Failed to load ${validatedURL}: ${errorDescription} (${errorCode})`);
    } catch (e) {}
  });

  win.loadURL(target).catch(err => {
    appendLog('loadURL failed', err && err.stack ? err.stack : String(err));
  });

  win.once('ready-to-show', () => {
    appendLog('window ready-to-show');
    try { win.show(); } catch (e) { appendLog('show failed', e && e.stack ? e.stack : String(e)); }
  });

  // Optional: open devtools when ELECTRON_DEBUG is set
  if (process.env.ELECTRON_DEBUG) win.webContents.openDevTools({ mode: 'detach' });

  win.on('closed', () => appendLog('window closed'));
  appendLog('createWindow: end');
}

app.whenReady().then(createWindow);

// On macOS, you may also want to set the Dock icon if available
app.whenReady().then(() => {
  try {
    const dockIcon = path.join(__dirname, 'assets', 'icon.png');
    // macOS prefers .icns, but set if present (Electron will try to convert)
    if (process.platform === 'darwin') {
      app.dock && app.dock.setIcon && app.dock.setIcon(dockIcon);
    }
  } catch (e) {
    // ignore errors setting icon
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
