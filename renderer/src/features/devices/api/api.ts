export type JoinStatus =
  | 'linked'
  | 'canceled'
  | 'invalid-code'
  | 'already-linked'
  | 'not-empty'
  | 'read-only'
  | 'busy'
  | 'timeout'
  | 'failed'

type JoinRequest = { id: string; invite: string }
export type Invitation = { id: string; code: string }

declare global {
  interface Window {
    devices?: {
      createInvite: () => Promise<Invitation | null>
      hasInvite: (inviteId: string) => Promise<boolean>
      revokeInvite: (inviteId: string) => Promise<boolean>
      join: (request: JoinRequest) => Promise<{ status: JoinStatus }>
      cancelJoin: (attemptId: string) => Promise<boolean>
    }
  }
}

const getDevices = () => {
  if (!window.devices) throw new Error('Device pairing is unavailable outside the desktop app.')

  return window.devices
}

export const devicesApi = {
  createInvite: () => getDevices().createInvite(),
  hasInvite: (inviteId: string) => getDevices().hasInvite(inviteId),
  revokeInvite: (inviteId: string) => getDevices().revokeInvite(inviteId),
  join: (request: JoinRequest) => getDevices().join(request),
  cancelJoin: (attemptId: string) => getDevices().cancelJoin(attemptId)
}
