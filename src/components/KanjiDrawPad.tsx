import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface KanjiDrawPadProps {
  character: string;
}

export const KanjiDrawPad: React.FC<KanjiDrawPadProps> = ({ character }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  useEffect(() => {
    clearCanvas();
  }, [character]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
  };

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#083a66';
    setDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawing) return;
    setDrawing(false);
    setStrokeCount((c) => c + 1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div className="kanji-pad-wrap">
        {/* Traditional 4-quadrant writing grid */}
        <svg
          width="220"
          height="220"
          viewBox="0 0 220 220"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <line x1="110" y1="0" x2="110" y2="220" stroke="#9fd6f5" strokeDasharray="5 5" strokeWidth="1.5" />
          <line x1="0" y1="110" x2="220" y2="110" stroke="#9fd6f5" strokeDasharray="5 5" strokeWidth="1.5" />
          <rect x="10" y="10" width="200" height="200" fill="none" stroke="#d9f0fc" strokeWidth="1.5" rx="8" />
        </svg>

        {/* Translucent kanji guide watermark */}
        {showGuide && (
          <div
            className="jp-text"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '158px',
              lineHeight: 1,
              color: 'rgba(0, 145, 224, 0.16)',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            {character}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={220}
          height={220}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ position: 'relative', zIndex: 2, cursor: 'crosshair', display: 'block' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          className="aero-btn aero-btn-glass aero-btn-sm"
          onClick={() => setShowGuide((g) => !g)}
        >
          {showGuide ? <EyeOff size={14} /> : <Eye size={14} />}
          {showGuide ? 'Ocultar guia' : 'Mostrar guia'}
        </button>
        <button
          type="button"
          className="aero-btn aero-btn-glass aero-btn-sm"
          onClick={clearCanvas}
        >
          <Eraser size={14} />
          Limpar
        </button>
        <span className="aero-badge badge-soft">
          <RotateCcw size={11} /> {strokeCount} traços feitos
        </span>
      </div>
    </div>
  );
};
