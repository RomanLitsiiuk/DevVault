// https://github.com/holepunchto/hello-pear-worker v1.2.0

const PearRuntime = require('pear-runtime') // pear-runtime on desktop; pear-mobile on mobile
const Hyperswarm = require('hyperswarm')
const Corestore = require('corestore')
const goodbye = require('graceful-goodbye')
const FramedStream = require('framed-stream')
const path = require('bare-path')
const dir = require('bare-storage')
const { isBareKit } = require('which-runtime')

const createVault = require('./vault')

// mobile doesn't have the executable path (argv[0])
// and the worker entry path (argv[1]) in the workers argv‘s
// ... to reuse the same worker in all platforms this logic is needed
const argv = (index) => Bare.argv[index + (isBareKit ? 0 : 2)]

const updaterConfig = {
  updates: argv(0) !== 'false',
  version: argv(1),
  upgrade: argv(2),
  name: argv(3),
  dir: argv(4) || dir.persistent(), // argv[4] is undefined in mobile
  app: argv(5) // argv[5] is undefined in mobile
}

const pipe = new FramedStream(Bare.IPC)
const store = new Corestore(path.join(updaterConfig.dir, 'pear-runtime', 'corestore'))
const vault = createVault(path.join(updaterConfig.dir, 'app-storage', 'vault'))
const stopVaultChanges = vault.onChanged(() => {
  if (!pipe.destroyed) pipe.write('vault:changed')
})
const swarm = new Hyperswarm()
const pear = new PearRuntime({ ...updaterConfig, swarm, store })

pear.updater.on('error', (err) => pipe.write('updater-error ' + err.message))

if (updaterConfig.updates !== false) {
  swarm.on('connection', (connection) => store.replicate(connection))
  swarm.join(pear.updater.drive.core.discoveryKey, {
    client: true,
    server: false
  })
}

// An append on the app's drive doesn't check for an update straight away: the
// updater defers it by a random delay of up to an hour (see PearRuntimeUpdater)
// so that a released fleet doesn't hit the seeder all at once. Forward the
// delay so the app can say it is waiting rather than look inert — without it,
// a staged update is indistinguishable from a broken updater for up to an hour.
pear.updater.on('update-scheduled', (delay) => pipe.write('update-scheduled ' + delay))
pear.updater.on('updating', () => pipe.write('updating'))
pear.updater.on('updated', () => pipe.write('updated'))
pear.on('minver-required', () => pipe.write('minver-required')) // for mobile store update notification

goodbye(async () => {
  stopVaultChanges()
  await vault.close()
  await swarm.destroy()
  await pear.close()
  await store.close()
})

pipe.on('data', async (data) => {
  const message = data.toString()
  if (message.startsWith('vault:request ')) {
    let request
    try {
      request = JSON.parse(message.slice('vault:request '.length))
    } catch {
      return
    }

    if (typeof request?.id !== 'string') {
      return
    }

    const { id, action, payload } = request

    let response
    try {
      let value

      if (action === 'list') {
        value = await vault.list()
      } else if (action === 'get') {
        value = await vault.get(payload)
      } else if (action === 'create') {
        value = await vault.create(payload)
      } else if (action === 'update') {
        value = await vault.update(payload)
      } else if (action === 'delete') {
        await vault.remove(payload)
      } else if (action === 'create-invite') {
        value = await vault.createInvite()
      } else if (action === 'has-invite') {
        value = await vault.hasInvite(payload)
      } else if (action === 'revoke-invite') {
        value = await vault.revokeInvite(payload)
      } else if (action === 'join') {
        value = await vault.join(payload)
      } else if (action === 'cancel-join') {
        value = vault.cancelJoin(payload)
      } else {
        throw new Error('Unknown vault action')
      }

      response = { id, ok: true, value }
    } catch {
      response = { id, ok: false }
    }
    pipe.write('vault:response ' + JSON.stringify(response))
    return
  }

  if (message !== 'pear:applyUpdate') {
    pipe.write('unknown-message ' + message)
    return
  }

  try {
    await pear.ready()
    await pear.updater.applyUpdate()
    pipe.write('pear:updateApplied')
  } catch (err) {
    pipe.write('pear:updateFailed ' + err.message)
  }
})

pipe.write('Hello from worker')
