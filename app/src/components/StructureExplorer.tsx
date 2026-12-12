import { useRef } from 'react';
import type { CellSection } from '../data/cellSections';
import { CELL_STRUCTURES } from '../data/cellStructures';
import type { Explorer } from '../hooks/useExplorer';
import { StructureIcon } from './StructureIcon';

interface Props {
  section: CellSection;
  explorer: Explorer;
}

export function StructureExplorer({ section, explorer }: Props) {
  const { selection, visited, select, practice, question, exit } = explorer;
  const { structures } = section;
  const count = structures.length;
  const index = structures.findIndex(({ id }) => id === selection?.id);
  const selected = structures[index];
  const detail = selected && CELL_STRUCTURES[selected.id];
  const list = useRef<HTMLUListElement>(null);

  const step = (delta: number, from = index, focusButton = false) => {
    const next = (from + delta + count) % count;
    select(structures[next].id);
    if (focusButton) list.current?.children[next].querySelector('button')?.focus();
  };

  return (
    <section className="info-card structure-explorer" aria-labelledby="structure-title">
      <div className="structure-header">
        <h3 id="structure-title">{practice ? '找一找' : '探索细胞结构'}</h3>
        <button className="practice-toggle" type="button" onClick={() => practice ? exit() : question(0)}>
          {!practice && (
            <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>
            </svg>
          )}
          {practice ? '退出练习' : '找一找'}
        </button>
      </div>
      {practice ? <PracticePanel section={section} explorer={explorer} /> : (
        <>
          <div className="explorer-progress">
            <progress max={count} value={visited.length} aria-label="探索进度" />
            <span>已探索 {visited.length} / {count}</span>
          </div>
          <ul className="structure-list" aria-label="可探索的细胞结构" ref={list}>
            {structures.map(({ id }, position) => (
              <li key={id}>
                <button
                  type="button"
                  className="structure-option"
                  aria-pressed={id === selection?.id}
                  onClick={() => select(id)}
                  onKeyDown={(event) => {
                    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
                    event.preventDefault();
                    const delta = event.key === 'ArrowRight' ? 1 : -1;
                    step(delta, position, true);
                  }}
                >
                  <StructureIcon id={id} />
                  {CELL_STRUCTURES[id].name}
                  {visited.includes(id) && <span className="structure-seen" aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </ul>
          {!selected && <p className="structure-instruction">点按剖面查看讲解，选择上方结构自动定位。</p>}
        </>
      )}

      {detail && selected && (
        <>
          <div className="structure-name">
            <div aria-live="polite" aria-atomic="true">
              <h4>{detail.name}</h4>
              <span lang="en">{detail.english}</span>
            </div>
            {!practice && (
              <div className="structure-nav">
                {[-1, 1].map((delta) => (
                  <button key={delta} type="button" onClick={() => step(delta)}
                    aria-label={delta < 0 ? '上一个结构' : '下一个结构'}
                    title={CELL_STRUCTURES[structures[(index + delta + count) % count].id].name}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d={delta < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} />
                    </svg>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="highlight-mode" role="group" aria-label="结构高亮方式">
            <button type="button" aria-pressed={explorer.highlightMode === 'dim'}
              title="保留选中结构的原色，压暗其他部位" onClick={() => explorer.setHighlightMode('dim')}>
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="5" />
              </svg>
              暗化其他
            </button>
            <button type="button" aria-pressed={explorer.highlightMode === 'brighten'}
              title="提亮选中的结构，适度压暗其他部位" onClick={() => explorer.setHighlightMode('brighten')}>
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="4.5" fill="currentColor" />
                <path d="M10 1v2m0 14v2M1 10h2m14 0h2M4 4l1 1m10 10 1 1M4 16l1-1M15 5l1-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              提亮选中
            </button>
          </div>
          <dl className="structure-details">
            <div className="observation">
              <dt>辨认要点</dt>
              <dd>{selected.observation}</dd>
            </div>
            <div>
              <dt>主要功能</dt>
              <dd>{detail.function}</dd>
            </div>
            <div>
              <dt>构造与位置</dt>
              <dd>{detail.anatomy}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}

function PracticePanel({ section, explorer }: Props) {
  const { practice, target, selection, question, hint, reveal } = explorer;
  if (!practice) return null;
  const count = section.structures.length;
  return (
    <div className="practice">
      <div aria-live="polite" aria-atomic="true">
        {target ? (
          <>
            <p>第 {practice.index + 1} / {count} 题</p>
            <strong>请在剖面上点出{CELL_STRUCTURES[target.id].name}</strong>
            {practice.hint && !selection && <p>{target.observation}</p>}
            {practice.feedback && <p className="practice-feedback">{practice.feedback}</p>}
          </>
        ) : <strong>练习完成！自主找到 {practice.found} / {count} 个结构。</strong>}
      </div>
      <div className="practice-actions">
        {!target ? <button type="button" onClick={() => question(0)}>再练一次</button>
          : selection ? (
            <button type="button" onClick={() => question(practice.index + 1)}>
              {practice.index + 1 === count ? '查看结果' : '下一题'}
            </button>
          ) : (
            <>
              <button type="button" onClick={hint} disabled={practice.hint}>位置提示</button>
              <button type="button" onClick={reveal}>查看答案</button>
            </>
          )}
      </div>
    </div>
  );
}
