'use strict';
// Electron-Hülle: startet den lokalen Server und zeigt ihn in einem Fenster.
const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const server = require('./src/server');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;

  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });

  app.whenReady().then(async () => {
    let port;
    try {
      ({ port } = await server.start({ dataDir: path.join(__dirname, 'data') }));
    } catch (err) {
      dialog.showErrorBox('Spielleiter', 'Der lokale Server konnte nicht starten:\n' + err.message);
      app.quit();
      return;
    }
    win = new BrowserWindow({
      width: 1440,
      height: 900,
      minWidth: 900,
      minHeight: 600,
      title: 'Spielleiter',
      backgroundColor: '#17150f',
      autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    win.webContents.setWindowOpenHandler(({ url }) => {
      // Kartenfenster für die Spieler: eigenes, frei verschiebbares Fenster (z. B. auf den zweiten Bildschirm)
      if (url.startsWith(`http://127.0.0.1:${port}/karte.html`)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 1280, height: 800, minWidth: 400, minHeight: 300,
            title: 'Spielerfenster', backgroundColor: '#0e1013', autoHideMenuBar: true,
            webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
          }
        };
      }
      if (/^https?:\/\//.test(url) && !url.startsWith(`http://127.0.0.1:${port}`)) shell.openExternal(url);
      return { action: 'deny' };
    });
    win.loadURL(`http://127.0.0.1:${port}/`);
  });

  app.on('before-quit', () => { server.stop(); });
  app.on('window-all-closed', () => app.quit());
}
