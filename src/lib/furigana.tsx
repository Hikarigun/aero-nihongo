import React from 'react';

interface FuriganaTextProps {
  text: string;
  showFurigana?: boolean;
  className?: string;
}

/**
 * Parses `{漢字|かんじ}` tokens into accessible `<ruby>` tags.
 * When `showFurigana` is false, hides the `<rt>` readings for real reading practice.
 */
export const FuriganaText: React.FC<FuriganaTextProps> = ({
  text,
  showFurigana = true,
  className = '',
}) => {
  const parts: React.ReactNode[] = [];
  const regex = /\{([^|{}]+)\|([^|{}]+)\}/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(<React.Fragment key={k++}>{text.slice(lastIdx, match.index)}</React.Fragment>);
    }
    const base = match[1];
    const rt = match[2];
    parts.push(
      <ruby key={k++} className="aero-ruby">
        {base}
        {showFurigana && <rt className="aero-rt">{rt}</rt>}
      </ruby>
    );
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(<React.Fragment key={k++}>{text.slice(lastIdx)}</React.Fragment>);
  }

  return <span className={`jp-text ${className}`}>{parts}</span>;
};

export function stripFurigana(text: string): string {
  return text.replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1');
}
