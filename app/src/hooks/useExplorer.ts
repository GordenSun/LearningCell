import { useCallback, useEffect, useState } from 'react';
import type { CellSection, StructureSelection } from '../data/cellSections';
import { CELL_STRUCTURES, type StructureId } from '../data/cellStructures';
import type { HighlightMode } from '../lib/sectionHighlight';

interface Practice {
  index: number;
  found: number;
  hint: boolean;
  feedback: string;
}

export function useExplorer(modelId: string, section?: CellSection) {
  const [selection, setSelection] = useState<StructureSelection | null>(null);
  const [highlightMode, setHighlightMode] = useState<HighlightMode>('dim');
  const [visited, setVisited] = useState<Record<string, StructureId[]>>({});
  const [practice, setPractice] = useState<Practice | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetId, setResetId] = useState(0);
  const target = practice && section?.structures[practice.index];

  const resetView = useCallback(() => {
    setAutoRotate(false);
    setResetId((id) => id + 1);
  }, []);

  const overview = useCallback(() => {
    setSelection(null);
    resetView();
  }, [resetView]);

  const exit = useCallback(() => {
    setPractice(null);
    overview();
  }, [overview]);

  const select = useCallback((id: StructureId, focus = true) => {
    setSelection({ id, focus });
    setAutoRotate(false);
    setVisited((previous) => {
      const seen = previous[modelId] ?? [];
      return seen.includes(id) ? previous : { ...previous, [modelId]: [...seen, id] };
    });
  }, [modelId]);

  const pick = useCallback((id: StructureId | null) => {
    if (!practice) {
      if (id) select(id, false);
      else setSelection(null);
      return;
    }
    if (!target || selection) return;
    if (!id) {
      setPractice({ ...practice, feedback: '没点到可识别的结构。可以复位视角，再点一下剖面。' });
    } else if (id === target.id) {
      setPractice({ ...practice, found: practice.found + 1, feedback: '找对了！' });
      select(id);
    } else {
      setPractice({ ...practice, feedback: '你点到了' + CELL_STRUCTURES[id].name + '，再试一次。' });
    }
  }, [practice, target, selection, select]);

  const question = (next: number) => {
    overview();
    setPractice({ index: next, found: next === 0 ? 0 : practice?.found ?? 0, hint: false, feedback: '' });
  };

  useEffect(() => {
    if (!selection && !practice) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) exit();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selection, practice, exit]);

  return {
    selection, visited: visited[modelId] ?? [], practice, target, autoRotate, resetId,
    select, pick, exit, question, highlightMode, setHighlightMode,
    rotate: () => setAutoRotate((rotating) => !rotating),
    reset: practice ? resetView : overview,
    hint: () => practice && setPractice({ ...practice, hint: true }),
    reveal: () => {
      if (!practice || !target || selection) return;
      setPractice({ ...practice, feedback: '答案已高亮' });
      select(target.id);
    },
  };
}

export type Explorer = ReturnType<typeof useExplorer>;
