// Preload is intentionally minimal and context-isolated.
// Use this to expose a safe, minimal API if needed.

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electronEnv', {
  targetUrl: process.env.TARGET_URL || null
});
