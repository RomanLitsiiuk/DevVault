const { contextBridge, ipcRenderer } = require('electron')

function toBuffer(data) {
  if (data === null || data === undefined || typeof data === 'number') return data
  return Buffer.from(data.buffer, data.byteOffset, data.byteLength)
}

contextBridge.exposeInMainWorld('bridge', {
  pkg() {
    return ipcRenderer.sendSync('pkg')
  },
  applyUpdate: () => ipcRenderer.invoke('pear:applyUpdate'),
  appAfterUpdate: () => ipcRenderer.invoke('app:afterUpdate'),
  startWorker: (specifier) => ipcRenderer.invoke('pear:startWorker', specifier),
  onWorkerStdout: (specifier, listener) => {
    const wrap = (evt, data) => listener(toBuffer(data))
    ipcRenderer.on('pear:worker:stdout:' + specifier, wrap)
    return () => ipcRenderer.removeListener('pear:worker:stdout:' + specifier, wrap)
  },
  onWorkerStderr: (specifier, listener) => {
    const wrap = (evt, data) => listener(toBuffer(data))
    ipcRenderer.on('pear:worker:stderr:' + specifier, wrap)
    return () => ipcRenderer.removeListener('pear:worker:stderr:' + specifier, wrap)
  },
  onWorkerIPC: (specifier, listener) => {
    const wrap = (evt, data) => listener(toBuffer(data))
    ipcRenderer.on('pear:worker:ipc:' + specifier, wrap)
    return () => ipcRenderer.removeListener('pear:worker:ipc:' + specifier, wrap)
  },
  onWorkerExit: (specifier, listener) => {
    const wrap = (evt, code) => listener(code)
    ipcRenderer.on('pear:worker:exit:' + specifier, wrap)
    return () => ipcRenderer.removeListener('pear:worker:exit:' + specifier, wrap)
  },
  writeWorkerIPC: (specifier, data) => {
    return ipcRenderer.invoke('pear:worker:writeIPC:' + specifier, data)
  }
})

contextBridge.exposeInMainWorld('vault', {
  listEnvironments: () => ipcRenderer.invoke('vault:list'),
  getEnvironment: (entryId) => ipcRenderer.invoke('vault:get', entryId),
  createEnvironment: (request) => ipcRenderer.invoke('vault:create', request),
  updateEnvironment: (request) => ipcRenderer.invoke('vault:update', request),
  deleteEnvironment: (entryId) => ipcRenderer.invoke('vault:delete', entryId),
  exportEnvironment: (entryId) => ipcRenderer.invoke('vault:export-env', entryId),
  onChanged: (listener) => {
    const notify = () => listener()
    ipcRenderer.on('vault:changed', notify)
    return () => ipcRenderer.removeListener('vault:changed', notify)
  }
})

contextBridge.exposeInMainWorld('devices', {
  createInvite: () => ipcRenderer.invoke('vault:create-invite'),
  hasInvite: (inviteId) => ipcRenderer.invoke('vault:has-invite', inviteId),
  revokeInvite: (inviteId) => ipcRenderer.invoke('vault:revoke-invite', inviteId),
  join: (request) => ipcRenderer.invoke('vault:join', request),
  cancelJoin: (attemptId) => ipcRenderer.invoke('vault:cancel-join', attemptId)
})
