const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  scanConfigs: () => ipcRenderer.invoke('config:scan'),
  readFile: (filePath) => ipcRenderer.invoke('config:read-file', filePath),
  getProfileName: () => ipcRenderer.invoke('app:get-profile'),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close')
});
