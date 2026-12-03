const { randomUUID } = require('node:crypto')
const { BrowserWindow, ipcMain } = require('electron')

const exportEnvironment = require('./exportEnvironment')

const responsePrefix = 'vault:response '

function requestVault(pipe, action, payload, timeoutMs = 10_000) {
  const id = randomUUID()
  const request = 'vault:request ' + JSON.stringify({ id, action, payload })

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      finish(new Error('The vault did not respond. Check the environment list before retrying.'))
    }, timeoutMs)

    function finish(error, value) {
      clearTimeout(timeout)

      pipe.removeListener('data', onData)
      pipe.removeListener('close', onClose)

      if (error) {
        reject(error)
      } else {
        resolve(value)
      }
    }

    function onData(data) {
      const message = data.toString()

      if (!message.startsWith(responsePrefix)) {
        return
      }

      let response
      try {
        response = JSON.parse(message.slice(responsePrefix.length))
      } catch {
        finish(new Error('The vault returned an invalid response.'))
        return
      }

      if (response?.id !== id) {
        return
      }

      finish(response.ok ? null : new Error('The vault operation failed.'), response.value)
    }

    function onClose() {
      finish(new Error('The vault worker closed.'))
    }

    pipe.on('data', onData)
    pipe.on('close', onClose)

    try {
      pipe.write(request)
    } catch (error) {
      finish(error)
    }
  })
}

module.exports = function registerVaultIPC(getPipe) {
  ipcMain.handle('vault:list', () => requestVault(getPipe(), 'list'))
  ipcMain.handle('vault:get', (_event, entryId) => requestVault(getPipe(), 'get', entryId))
  ipcMain.handle('vault:create', (_event, request) => requestVault(getPipe(), 'create', request))
  ipcMain.handle('vault:update', (_event, request) => requestVault(getPipe(), 'update', request))
  ipcMain.handle('vault:delete', (_event, entryId) => requestVault(getPipe(), 'delete', entryId))
  ipcMain.handle('vault:export-env', async (event, entryId) => {
    const window = BrowserWindow.fromWebContents(event.sender)

    if (!window || event.senderFrame !== event.sender.mainFrame || typeof entryId !== 'string') {
      throw new Error('Invalid environment export request.')
    }

    const entry = await requestVault(getPipe(), 'get', entryId)

    if (!entry) return { status: 'missing' }

    if (window.isDestroyed()) return { status: 'canceled' }

    try {
      return await exportEnvironment(window, entry.variables)
    } catch {
      throw new Error('Could not export the environment.')
    }
  })

  ipcMain.handle('vault:create-invite', () => requestVault(getPipe(), 'create-invite'))
  ipcMain.handle('vault:has-invite', (_event, inviteId) =>
    requestVault(getPipe(), 'has-invite', inviteId)
  )
  ipcMain.handle('vault:revoke-invite', (_event, inviteId) =>
    requestVault(getPipe(), 'revoke-invite', inviteId)
  )
  ipcMain.handle('vault:join', (_event, request) =>
    requestVault(getPipe(), 'join', request, 70_000)
  )
  ipcMain.handle('vault:cancel-join', (_event, attemptId) =>
    requestVault(getPipe(), 'cancel-join', attemptId)
  )
}
