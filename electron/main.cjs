const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');

const APP_ROOT = path.resolve(__dirname, '..');

let mainWindow = null;
let serverInstance = null;
let serverUrl = null;

async function bootBackend() {
  const userDataDir = path.join(app.getPath('userData'), 'data');
  fs.mkdirSync(userDataDir, { recursive: true });

  process.env.DATA_DIR = userDataDir;
  process.env.STORAGE_MODE = process.env.STORAGE_MODE || 'auto';
  process.env.NODE_ENV = 'production';
  process.env.HOST = '127.0.0.1';

  const serverUrlPath = pathToFileURL(path.join(APP_ROOT, 'server', 'server.js')).href;
  const seedUrlPath = pathToFileURL(path.join(APP_ROOT, 'server', 'services', 'seedService.js')).href;

  const { startServer } = await import(serverUrlPath);
  const { ensureDemoUserAndSeed } = await import(seedUrlPath);

  const usersFile = path.join(userDataDir, 'users.json');
  const firstRun = !fs.existsSync(usersFile) || fs.readFileSync(usersFile, 'utf8').trim() === '[]';

  const result = await startServer({
    port: 0,
    host: '127.0.0.1',
    serveStatic: true,
  });

  if (firstRun) {
    await ensureDemoUserAndSeed();
  }

  serverInstance = result.server;
  serverUrl = `http://127.0.0.1:${result.port}`;
  return serverUrl;
}

function buildAppMenu(url) {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open in Default Browser (localhost)',
          click: () => {
            if (url) shell.openExternal(url);
          },
        },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  try {
    const url = await bootBackend();
    buildAppMenu(url);

    mainWindow = new BrowserWindow({
      width: 1320,
      height: 840,
      minWidth: 960,
      minHeight: 640,
      title: 'Smart Expense Tracker',
      backgroundColor: '#0f172a',
      webPreferences: {
        preload: path.join(APP_ROOT, 'electron', 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
      if (target.startsWith('http://127.0.0.1') || target.startsWith('http://localhost')) {
        return { action: 'allow' };
      }
      shell.openExternal(target);
      return { action: 'deny' };
    });

    await mainWindow.loadURL(url);
    mainWindow.on('closed', () => {
      mainWindow = null;
    });
  } catch (err) {
    dialog.showErrorBox('Startup Error', `Failed to start Smart Expense Tracker:\n${err.message}`);
    app.quit();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (serverInstance) {
    serverInstance.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null && serverUrl) {
    createWindow();
  }
});
