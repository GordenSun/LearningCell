import { useEffect, useRef } from 'react';
import type { CellSection } from '../data/cellSections';
import type { StructureId } from '../data/cellStructures';
import type { CellModel } from '../data/models';
import { StructureExplorer } from './StructureExplorer';

interface Props {
  model: CellModel;
  section?: CellSection;
  selectedStructure: StructureId | null;
  onSelectStructure: (id: StructureId | null) => void;
}

export function InfoPanel({ model, section, selectedStructure, onSelectStructure }: Props) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (selectedStructure) panelRef.current?.scrollTo({ top: 0 });
  }, [selectedStructure]);

  return (
    <aside
      className="info-panel"
      style={{ '--accent': model.accent } as React.CSSProperties}
      ref={panelRef}
    >
      {section && (
        <StructureExplorer
          section={section}
          selectedId={selectedStructure}
          onSelect={onSelectStructure}
        />
      )}

      <section className="info-card hero-card">
        <header>
          <span className="card-eyebrow">本节焦点</span>
          <h2>{model.name}</h2>
          <p className="info-tagline">{model.subtitle}</p>
        </header>
        <dl className="info-grid">
          <div>
            <dt>类别</dt>
            <dd>{model.category}</dd>
          </div>
          <div>
            <dt>尺寸</dt>
            <dd>{model.size}</dd>
          </div>
          <div>
            <dt>所在部位</dt>
            <dd>{model.location}</dd>
          </div>
          <div>
            <dt>光镜可见</dt>
            <dd>
              <span className={`pill ${model.visibleInLM.startsWith('是') ? 'on' : 'off'}`}>
                {model.visibleInLM}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="info-card">
        <span className="card-eyebrow">概念解读</span>
        <p className="info-description">{model.description}</p>
      </section>

      <section className="info-card">
        <span className="card-eyebrow">关键结构</span>
        <ul className="feature-list">
          {model.features.map((f) => (
            <li key={f.name}>
              <span className="feature-dot" />
              <div>
                <div className="feature-name">{f.name}</div>
                <div className="feature-detail">{f.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="info-card fun-card">
        <span className="card-eyebrow">趣味知识</span>
        <p className="fun-text">{model.funFact}</p>
      </section>

      <section className="info-card occur-card">
        <span className="card-eyebrow">分布与生境</span>
        <p>{model.whereItOccurs.text}</p>
        <div className="habitat">{model.whereItOccurs.habitat}</div>
      </section>
    </aside>
  );
}
