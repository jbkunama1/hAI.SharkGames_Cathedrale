const { contextBridge, ipcRenderer } = require('electron');

// Sichere Brücke für Kommunikation zwischen Main und Renderer
// Hier können Umgebungsvariablen oder Funktionen exponiert werden
contextBridge.exposeInMainWorld('electron, {
  getVersion: () => ipcRenderer.invoke('get-version')
});