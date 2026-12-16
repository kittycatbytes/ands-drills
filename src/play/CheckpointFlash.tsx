import { useEffect } from 'react'

export function CheckpointFlash({ title, onDone }: { title: string; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1600)
    return () => window.clearTimeout(timer)
  }, [title, onDone])

  return (
    <div className="checkpoint-flash" role="status">
      <p>Checkpoint</p>
      <p className="checkpoint-title">{title}</p>
    </div>
  )
}
