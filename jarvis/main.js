const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');

let win;

app.whenReady().then(() => {
  // Allow all CSP and mixed content for the embedded iframe
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ["default-src * 'unsafe-inline' 'unsafe-eval' data: blob:;"],
      },
    });
  });

  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    transparent: false,
    backgroundColor: '#000000',
    titleBarStyle: 'hidden',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.loadFile('index.html');
  win.maximize();

  // Dev tools: press F12
  win.webContents.on('before-input-event', (_, input) => {
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
});

ipcMain.on('win-minimize', () => win?.minimize());
ipcMain.on('win-maximize', () => win?.isMaximized() ? win.unmaximize() : win.maximize());
ipcMain.on('win-close', () => win?.close());

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
