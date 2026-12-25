import React from 'react';
import { BookOpenCheck, Headphones, Sparkles } from 'lucide-react';
import type { JlptLevel, PracticeSubTab, SrsItemKind, SrsRecord, VocabItem } from '../types';
import { playBubbleClick } from '../lib/audio';
import { RenshuuQuizPage } from './RenshuuQuizPage';
import { ListeningStudioPage } from './ListeningStudioPage';
import { ReadingsPage } from './ReadingsPage';

interface PracticeHubPageProps {
  subTab: PracticeSubTab;
  onChangeSubTab: (t: PracticeSubTab) => void;
  preset: { level?: JlptLevel; mode?: string };
  customQuizPool: { title: string; items: VocabItem[] } | null;
  onClearCustomPool: () => void;
  showFurigana: boolean;
  srsMap: Record<string, SrsRecord>;
  onAddSrs: (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
  onRecordSrs: (
    item: {
      kind: SrsItemKind;
      id: string;
      level: string;
      label: string;
      sublabel: string;
      meaning: string;
    },
    isCorrect: boolean
  ) => void;
  onGainXp: (correct: number, total: number, xp: number, completed?: boolean) => void;
}

export const PracticeHubPage: React.FC<PracticeHubPageProps> = ({
  subTab,
  onChangeSubTab,
  preset,
  customQuizPool,
  onClearCustomPool,
  showFurigana,
  srsMap,
  onAddSrs,
  onRecordSrs,
  onGainXp,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Sparkles size={19} color="#16a34a" />
            Centro de Prática — Fixação, Audição e Leitura
          </div>
          <div className="aero-tabs">
            <button
              type="button"
              className={`aero-tab ${subTab === 'renshuu' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                onChangeSubTab('renshuu');
              }}
            >
              <Sparkles size={14} /> Revisão &amp; Treinos Renshuu
            </button>
            <button
              type="button"
              className={`aero-tab ${subTab === 'audicao' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                onChangeSubTab('audicao');
              }}
            >
              <Headphones size={14} /> Estúdio de Audição
            </button>
            <button
              type="button"
              className={`aero-tab ${subTab === 'leituras' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                onChangeSubTab('leituras');
              }}
            >
              <BookOpenCheck size={14} /> Leituras Graduadas
            </button>
          </div>
        </div>
      </section>

      {subTab === 'renshuu' && (
        <RenshuuQuizPage
          initialLevel={preset.level}
          initialMode={preset.mode}
          customVocabPool={customQuizPool}
          onClearCustomPool={onClearCustomPool}
          showFurigana={showFurigana}
          srsMap={srsMap}
          onRecordSrs={onRecordSrs}
          onFinishSession={onGainXp}
        />
      )}

      {subTab === 'audicao' && (
        <ListeningStudioPage
          initialLevel={preset.level}
          srsMap={srsMap}
          onAddSrs={onAddSrs}
          onGainXp={(c, t, xp) => onGainXp(c, t, xp, false)}
        />
      )}

      {subTab === 'leituras' && (
        <ReadingsPage
          showFurigana={showFurigana}
          onGainXp={(c, t, xp) => onGainXp(c, t, xp, false)}
        />
      )}
    </div>
  );
};
