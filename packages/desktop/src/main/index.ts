import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import * as path from 'path';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: 'OmniEnterprise POS',
    backgroundColor: '#f5f5f5',
  });

  const menuTemplate: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        { label: 'New Sale', accelerator: 'CmdOrCtrl+N', click: () => mainWindow?.webContents.send('new-sale') },
        { label: 'Open Register', accelerator: 'CmdOrCtrl+O', click: () => mainWindow?.webContents.send('open-register') },
        { type: 'separator' },
        { label: 'Exit', accelerator: 'Alt+F4', click: () => app.quit() },
      ],
    },
    {
      label: 'POS',
      submenu: [
        { label: 'Process Sale', accelerator: 'F5', click: () => mainWindow?.webContents.send('process-sale') },
        { label: 'Hold Order', accelerator: 'F6', click: () => mainWindow?.webContents.send('hold-order') },
        { label: 'Void Item', accelerator: 'F7', click: () => mainWindow?.webContents.send('void-item') },
        { type: 'separator' },
        { label: 'Open Drawer', accelerator: 'F8', click: () => mainWindow?.webContents.send('open-drawer') },
      ],
    },
    {
      label: 'Inventory',
      submenu: [
        { label: 'Stock In', click: () => mainWindow?.webContents.send('stock-in') },
        { label: 'Stock Count', click: () => mainWindow?.webContents.send('stock-count') },
        { label: 'Transfers', click: () => mainWindow?.webContents.send('transfers') },
      ],
    },
    {
      label: 'Reports',
      submenu: [
        { label: 'Daily Summary', click: () => mainWindow?.webContents.send('daily-summary') },
        { label: 'Sales Report', click: () => mainWindow?.webContents.send('sales-report') },
        { label: 'Inventory Report', click: () => mainWindow?.webContents.send('inventory-report') },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'About', click: () => mainWindow?.webContents.send('about') },
        { label: 'Check for Updates', click: () => mainWindow?.webContents.send('check-updates') },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.handle('get-app-version', () => app.getVersion());
ipcMain.handle('get-platform', () => process.platform);

ipcMain.handle('print-receipt', async (_event, receiptData: any) => {
  // ESC/POS printing logic
  console.log('Printing receipt:', receiptData);
  return { success: true };
});

ipcMain.handle('sync-data', async (_event, data: any) => {
  try {
    const response = await fetch('http://localhost:3000/api/sync/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  } catch (error: any) {
    return { error: error.message };
  }
});

ipcMain.handle('get-products', async () => {
  try {
    const response = await fetch('http://localhost:3000/api/products');
    return response.json();
  } catch (error: any) {
    return { data: [] };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});