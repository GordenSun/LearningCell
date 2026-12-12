import type { StructureId } from '../data/cellStructures';

const shapes = {
  'cell-wall': <g stroke="#58783b">
    <rect x="3" y="3" width="26" height="26" rx="7" fill="#a6ca77"/>
    <rect x="7" y="7" width="18" height="18" rx="5" fill="#edf4dc"/>
    <path d="M10 5h12M10 27h12" stroke="#e4f5bd"/>
  </g>,
  'cell-membrane': <g stroke="#6661a1">
    <circle cx="16" cy="16" r="13" fill="#b6c7f8"/>
    <circle cx="16" cy="16" r="10" fill="#eeedff"/>
    <path d="M6 10l2 1m16 11 2 1m-17 2 1-2m11-16 1-2" strokeWidth="3"/>
  </g>,
  chloroplast: <g transform="rotate(-32 16 16)" stroke="#456d2d">
    <ellipse cx="16" cy="16" rx="14" ry="9" fill="#acd66d"/>
    <path d="M7 13h5m-5 3h5m-5 3h5m2-7h5m-5 3h5m-5 3h5m2-5h4m-4 3h4m-4 3h4" strokeWidth="2"/>
  </g>,
  vacuole: <g stroke="#4688a9">
    <path d="M3 12C4 3 13 7 17 7S29 4 29 14 22 27 15 27 2 21 3 12Z" fill="#a7d9ed"/>
    <path d="M7 15q-1-6 5-5" stroke="white" strokeWidth="2" fill="none"/>
  </g>,
  nucleus: <g stroke="#6a4c9d">
    <circle cx="16" cy="16" r="13" fill="#b297dc"/>
    <path d="M17 3Q6 16 17 29A13 13 0 0 1 17 3" fill="#8461b9"/>
    <circle cx="18" cy="16" r="5" fill="#4e398f"/>
    <path d="M8 12l1-1m-1 9 1 1" stroke="#eadbfd" strokeWidth="2"/>
  </g>,
  nucleolus: <g stroke="#6452a0">
    <circle cx="16" cy="16" r="13" fill="#ece5fd" strokeDasharray="2 3"/>
    <circle cx="16" cy="16" r="8.5" fill="#58439b"/>
    <path d="M11 14q1-3 4-3" stroke="#ccbdff" strokeWidth="2" fill="none"/>
  </g>,
  mitochondrion: <g transform="rotate(-34 16 16)" stroke="#a04c26">
    <path d="M2 17C2 5 30 3 30 17Q29 26 19 23C11 21 4 29 2 17Z" fill="#e48554"/>
    <path d="M6 17q1-9 3-2t4-1 4 0 4 0 4 3" fill="none" stroke="#ffedb0" strokeWidth="2"/>
  </g>,
  'endoplasmic-reticulum': <g fill="none" stroke="#5778b6" strokeWidth="3">
    <path d="M4 11q4-7 11-4t12-1M4 17q4-7 11-4t12-1M5 23q4-7 11-4t12-1M11 27q2-3 6-2t9 0"/>
  </g>,
  golgi: <g fill="none" stroke="#c57758" strokeWidth="3">
    <path d="M8 5q7 6 16 1M5 10q10 7 22 1M6 16q9 6 19 1M9 22q7 4 13 1"/>
    <circle cx="27" cy="24" r="2" strokeWidth="1" fill="#f8bb80"/>
    <circle cx="5" cy="26" r="2" strokeWidth="1" fill="#f8bb80"/>
  </g>,
  lysosome: <g stroke="#588453" fill="#b1d888">
    <circle cx="16" cy="16" r="12"/>
    <path d="M11 12h1m8 1h1m-7 7h1m5 1h1" strokeWidth="4"/>
  </g>,
  centrosome: <g stroke="#b67826" fill="#f4c15c">
    <rect x="4" y="7" width="9" height="18" rx="3" transform="rotate(20 8 16)"/>
    <rect x="14" y="15" width="16" height="9" rx="3" transform="rotate(20 22 19)"/>
    <path d="M11 10 7 22m10-4 10 4"/>
  </g>,
};

export function StructureIcon({ id }: { id: StructureId }) {
  return <svg viewBox="0 0 32 32" width="24" height="24" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">{shapes[id]}</svg>;
}
