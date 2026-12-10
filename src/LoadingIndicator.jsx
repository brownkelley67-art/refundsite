import { useEffect } from 'react'
import { LoaderCircle } from 'lucide-react'

export function FullScreenLoader({ label = 'Loading information…' }) {
  useEffect(() => {
    const activeLoaders = Number(document.body.dataset.fullScreenLoaders ?? '0') + 1
    document.body.dataset.fullScreenLoaders = String(activeLoaders)
    document.body.classList.add('fullscreen-loading')

    return () => {
      const remainingLoaders = Number(document.body.dataset.fullScreenLoaders ?? '1') - 1
      if (remainingLoaders > 0) {
        document.body.dataset.fullScreenLoaders = String(remainingLoaders)
      } else {
        delete document.body.dataset.fullScreenLoaders
        document.body.classList.remove('fullscreen-loading')
      }
    }
  }, [])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-paper/30 px-6 backdrop-blur-lg"
    >
      <div className="flex flex-col items-center text-center">
        <img src="/logo-mark.png" alt="" className="mb-6 h-16 w-[72px] object-contain" />
        <LoaderCircle size={34} className="animate-spin text-brand motion-reduce:animate-none" aria-hidden="true" />
        <span className="mt-4 font-medium text-ink">{label}</span>
        <span className="mt-2 text-sm text-muted">Please wait a moment.</span>
      </div>
    </div>
  )
}

export default function LoadingIndicator({ label, className = '' }) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 ${className}`}>
      <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
