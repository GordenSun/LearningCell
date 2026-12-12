import { useRef } from 'react';
import type { CellSection } from '../data/cellSections';
import { CELL_STRUCTURES, type StructureId } from '../data/cellStructures';

interface Props {
  section: CellSection;
  selectedId: StructureId | null;
  onSelect: (id: StructureId | null) => void;
}

export function StructureExplorer({ section, selectedId, onSelect }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const selected = section.structures.find(({ id }) => id === selectedId);
  const detail = selected && CELL_STRUCTURES[selected.id];

  const clearSelection = () => {
    listRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    onSelect(null);
  };

  return (
    <section className="info-card structure-explorer" aria-labelledby="structure-title">
      <div className="structure-header">
        <h3 id="structure-title">探索细胞结构</h3>
        {selected && (
          <button className="structure-clear" type="button" onClick={clearSelection}>
            清除选择
          </button>
        )}
      </div>
      {!selected && <p className="structure-instruction">点按模型上的结构，或从列表选择。</p>}

      <ul className="structure-list" aria-label="可探索的细胞结构" ref={listRef}>
        {section.structures.map(({ id }) => (
          <li key={id}>
            <button
              type="button"
              className="structure-option"
              aria-pressed={id === selectedId}
              onClick={() => onSelect(id)}
            >
              {CELL_STRUCTURES[id].name}
            </button>
          </li>
        ))}
      </ul>

      <div aria-live="polite" aria-atomic="true">
        {detail && (
          <div className="structure-name">
            <h4>{detail.name}</h4>
            <span lang="en">{detail.english}</span>
          </div>
        )}
      </div>
      {detail && selected && (
        <dl className="structure-details">
          <div>
            <dt>构造与位置</dt>
            <dd>{detail.anatomy}</dd>
          </div>
          <div>
            <dt>主要功能</dt>
            <dd>{detail.function}</dd>
          </div>
          <div>
            <dt>模型中怎么认</dt>
            <dd>{selected.observation}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
