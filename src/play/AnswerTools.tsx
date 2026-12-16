import { useEffect, useState } from 'react'

export type AnswerView = {
  wrap: boolean
  wide: boolean
  light: boolean
}

const storageKey = 'ands-answer-view'

export function readAnswerView(): AnswerView {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { wrap: false, wide: false, light: false }
    const parsed = JSON.parse(raw) as Partial<AnswerView>
    return {
      wrap: parsed.wrap === true,
      wide: parsed.wide === true,
      light: parsed.light === true,
    }
  } catch {
    return { wrap: false, wide: false, light: false }
  }
}

export function storeAnswerView(view: AnswerView) {
  localStorage.setItem(storageKey, JSON.stringify(view))
}

function WrapIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 3.5h12M2 7.5h7.2a2.6 2.6 0 0 1 0 5.2H6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4.4 10.8 6.2 12.7 4.4 14.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function WideIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M1.5 3.5v9M14.5 3.5v9M4.2 8H1.5m0 0 2-2m-2 2 2 2M11.8 8h2.7m0 0-2-2m2 2-2 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="6" y="6" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 10V3h7" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function ContrastIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 2a6 6 0 0 1 0 12Z" fill="currentColor" />
    </svg>
  )
}

export function answersNeedScroll(root: HTMLElement): boolean {
  const blocks = [...root.querySelectorAll('pre')]
  if (blocks.length === 0) return false
  const probe = document.createElement('pre')
  probe.style.position = 'fixed'
  probe.style.left = '-10000px'
  probe.style.top = '0'
  probe.style.visibility = 'hidden'
  probe.style.width = 'max-content'
  probe.style.maxWidth = 'none'
  probe.style.whiteSpace = 'pre'
  probe.style.margin = '0'
  probe.style.border = '0'
  document.body.appendChild(probe)
  try {
    return blocks.some((block) => {
      const style = getComputedStyle(block)
      probe.style.font = style.font
      probe.style.padding = style.padding
      probe.style.letterSpacing = style.letterSpacing
      probe.textContent = block.textContent
      return probe.getBoundingClientRect().width > block.clientWidth + 1
    })
  } finally {
    probe.remove()
  }
}

export function AnswerTools({
  view,
  showWrap,
  snippet,
  onToggle,
}: {
  view: AnswerView
  showWrap: boolean
  snippet: string
  onToggle: (key: keyof AnswerView) => void
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCopied(false)
  }, [snippet])

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
    } catch {
      const area = document.createElement('textarea')
      area.value = snippet
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="answer-tools" role="toolbar" aria-label="Answer display">
      <button type="button" aria-pressed={copied} aria-label={copied ? 'Copied' : 'Copy code'} onClick={() => void copy()}>
        <CopyIcon />
      </button>
      {showWrap ? (
        <button type="button" aria-pressed={view.wrap} aria-label="Wrap text" onClick={() => onToggle('wrap')}>
          <WrapIcon />
        </button>
      ) : null}
      <button type="button" aria-pressed={view.wide} aria-label="Full width" onClick={() => onToggle('wide')}>
        <WideIcon />
      </button>
      <button type="button" aria-pressed={view.light} aria-label="Light code" onClick={() => onToggle('light')}>
        <ContrastIcon />
      </button>
    </div>
  )
}
