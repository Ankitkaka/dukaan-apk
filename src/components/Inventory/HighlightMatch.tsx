import React from 'react';

interface HighlightMatchProps {
  text?: string | null;
  query: string;
  className?: string;
}

export const HighlightMatch: React.FC<HighlightMatchProps> = ({
  text,
  query,
  className = '',
}) => {
  if (!text) return null;
  const trimmed = query.trim();
  if (!trimmed) return <span className={className}>{text}</span>;

  try {
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);

    return (
      <span className={className}>
        {parts.map((part, i) =>
          part.toLowerCase() === trimmed.toLowerCase() ? (
            <mark
              key={i}
              className="bg-amber-300/90 dark:bg-amber-500/60 text-slate-900 dark:text-white px-0.5 py-0.2 rounded font-extrabold shadow-2xs"
            >
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  } catch (err) {
    return <span className={className}>{text}</span>;
  }
};
