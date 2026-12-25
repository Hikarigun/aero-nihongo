import React from 'react';

export const LevelBadge: React.FC<{ level?: string }> = ({ level }) => {
  if (!level) return null;
  const cls =
    level === 'N5'
      ? 'badge-n5'
      : level === 'N4'
        ? 'badge-n4'
        : level === 'N3'
          ? 'badge-n3'
          : 'badge-n2';
  return <span className={`aero-badge ${cls}`}>{level}</span>;
};

export const MasteryPips: React.FC<{ mastery: number; showLabel?: boolean }> = ({
  mastery,
  showLabel = false,
}) => {
  const clamped = Math.max(0, Math.min(10, Math.round(mastery)));
  return (
    <span className="mastery-pips" title={`Maestria Renshuu: ${clamped}/10`}>
      {Array.from({ length: 10 }, (_, idx) => {
        const filled = idx < clamped;
        const tone = clamped >= 8 ? 'lit-high' : clamped >= 4 ? 'lit-mid' : 'lit-low';
        return <span key={idx} className={`mastery-pip ${filled ? tone : ''}`} />;
      })}
      {showLabel && (
        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0b4b7c', marginLeft: 4 }}>
          {clamped}/10
        </span>
      )}
    </span>
  );
};

export const MasteryTube: React.FC<{
  pct: number;
  variant?: 'green' | 'blue' | 'gold';
  height?: number;
}> = ({ pct, variant = 'green', height = 12 }) => {
  const safe = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className="mastery-tube" style={{ height }}>
      <div
        className={`mastery-fill ${variant === 'blue' ? 'blue' : variant === 'gold' ? 'gold' : ''}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
};
