/** Renders admin-entered plain text, treating blank lines as paragraph breaks. Never renders HTML. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {text
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i} className="mb-4 whitespace-pre-line last:mb-0">
            {p.trim()}
          </p>
        ))}
    </div>
  );
}
