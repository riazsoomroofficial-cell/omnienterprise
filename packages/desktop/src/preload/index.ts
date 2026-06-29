import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getPlatform: () => ipcRenderer.invoke('get-platform'),
  printReceipt: (data: any) => ipcRenderer.invoke('print-receipt', data),
  syncData: (data: any) => ipcRenderer.invoke('sync-data', data),
  getProducts: () => ipcRenderer.invoke('get-products'),

  onNewSale: (callback: () => void) => ipcRenderer.on('new-sale', callback),
  onProcessSale: (callback: () => void) => ipcRenderer.on('process-sale', callback),
  onHoldOrder: (callback: () => void) => ipcRenderer.on('hold-order', callback),
  onOpenDrawer: (callback: () => void) => ipcRenderer.on('open-drawer', callback),
});

export {};