import { contextBridge, ipcRenderer } from 'electron';

const khidkiApi = {
  system: {
    getInfo: () => ipcRenderer.invoke('system:getInfo'),
    shutdown: () => ipcRenderer.invoke('system:shutdown'),
    restart: () => ipcRenderer.invoke('system:restart'),
    log: (level: 'INFO' | 'WARN' | 'ERROR', msg: string) => ipcRenderer.invoke('system:log', level, msg),
    getLogs: () => ipcRenderer.invoke('system:getLogs'),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (patch: Record<string, unknown>) => ipcRenderer.invoke('settings:save', patch),
  },
  notes: {
    getAll: () => ipcRenderer.invoke('notes:getAll'),
    saveAll: (notes: unknown[]) => ipcRenderer.invoke('notes:saveAll', notes),
  },
  notifications: {
    getAll: () => ipcRenderer.invoke('notifications:getAll'),
    saveAll: (list: unknown[]) => ipcRenderer.invoke('notifications:saveAll', list),
  },
  fs: {
    list: (relPath = '') => ipcRenderer.invoke('fs:list', relPath),
    readText: (relPath: string) => ipcRenderer.invoke('fs:readText', relPath),
    writeText: (relPath: string, content: string) => ipcRenderer.invoke('fs:writeText', relPath, content),
    writeBase64: (relPath: string, base64Data: string) => ipcRenderer.invoke('fs:writeBase64', relPath, base64Data),
    readDataUrl: (relPath: string) => ipcRenderer.invoke('fs:readDataUrl', relPath),
    mkdir: (relPath: string) => ipcRenderer.invoke('fs:mkdir', relPath),
    rename: (oldRelPath: string, newRelPath: string) => ipcRenderer.invoke('fs:rename', oldRelPath, newRelPath),
    moveToTrash: (relPath: string) => ipcRenderer.invoke('fs:moveToTrash', relPath),
    exists: (relPath: string) => ipcRenderer.invoke('fs:exists', relPath),
    search: (query: string) => ipcRenderer.invoke('fs:search', query),
  },
  trash: {
    list: () => ipcRenderer.invoke('trash:list'),
    restore: (id: string) => ipcRenderer.invoke('trash:restore', id),
    deletePermanent: (id: string) => ipcRenderer.invoke('trash:deletePermanent', id),
    empty: () => ipcRenderer.invoke('trash:empty'),
  },
};

contextBridge.exposeInMainWorld('khidkiAPI', khidkiApi);
