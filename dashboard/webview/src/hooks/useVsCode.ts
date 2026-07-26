import { useEffect } from 'react'
import { useStore } from '../store'

declare global {
  interface Window {
    acquireVsCodeApi: () => {
      postMessage: (msg: unknown) => void
      getState: () => unknown
      setState: (state: unknown) => void
    }
  }
}

const vscode = window.acquireVsCodeApi?.() ?? null

export function useVsCode() {
  const setData = useStore((s) => s.setData)
  const setLogoUri = useStore((s) => s.setLogoUri)

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const message = event.data
      if (message.type === 'update' && message.payload) {
        const { logoUri, ...rest } = message.payload
        if (logoUri) setLogoUri(logoUri)
        setData(rest)
      }
    }

    window.addEventListener('message', handler)

    vscode?.postMessage({ type: 'ready' })

    return () => window.removeEventListener('message', handler)
  }, [setData, setLogoUri])

  const postMessage = (type: string, payload?: unknown) => {
    vscode?.postMessage({ type, payload })
  }

  return { postMessage }
}
