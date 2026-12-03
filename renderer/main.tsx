import { createRoot } from 'react-dom/client'

declare global {
  interface Window {
    bridge?: {
      startWorker(specifier: string): Promise<void>
    }
  }
}

const root = document.getElementById('root')

if (!root) throw new Error('Renderer root is missing')

createRoot(root).render(
  <main>
    <h1>DevVault</h1>
  </main>
)

window.bridge?.startWorker('/workers/main.js').catch(console.error)
