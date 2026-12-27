/** Text where `backticks` mark code, as in Markdown. */
export function Prose({ children }: { children: string }) {
  return children.split('`').map((part, index) =>
    index % 2 === 1 ? <code key={index} className="text-[0.95em] text-ink">{part}</code> : part)
}
