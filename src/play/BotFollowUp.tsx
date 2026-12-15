import { useState } from 'react'
import { followUpPrompt } from './follow-up.ts'
import type { Round } from './rounds.ts'

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 15V5h10" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function BotFollowUp({ round }: { round: Round }) {
  const prompt = followUpPrompt(round)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt.text)
    } catch {
      const area = document.createElement('textarea')
      area.value = prompt.text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section className="bot-follow">
      <h3>Prompt for bot follow up question...</h3>
      <button type="button" className="bot-copy" aria-label={copied ? 'Copied' : 'Copy prompt'} onClick={() => void copy()}>
        <CopyIcon />
      </button>
      <p>{prompt.problem}</p>
      <p>{prompt.solution}</p>
      <p>{prompt.closing}</p>
    </section>
  )
}
