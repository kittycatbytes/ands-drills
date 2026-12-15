import type { Phrase } from './types.ts'

export function Speech({ paragraphs }: { paragraphs: Phrase[][] }) {
  return (
    <div className="say">
      {paragraphs.map((parts, index) => (
        <p key={index}>
          {parts.map((part, partIndex) => {
            if (typeof part === 'string') return <span key={partIndex}>{part}</span>
            if (part.mark === 'strong') return <strong key={partIndex}>{part.text}</strong>
            return <em key={partIndex}>{part.text}</em>
          })}
        </p>
      ))}
    </div>
  )
}
