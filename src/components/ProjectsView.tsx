import { useState } from 'react';
import { ArrowUpRight, Play, Search } from 'lucide-react';
import type { SoundProject } from '../types';
import { soundEngine } from '../utils/soundEngine';
const categories = [
  ['all', '전체'],
  ['subculture', '서브컬처'],
  ['action', '액션'],
  ['sci-fi', 'SF'],
  ['fantasy', '판타지'],
];
export function ProjectsView({
  projects,
  onSelectProject,
}: {
  projects: SoundProject[];
  onSelectProject: (p: SoundProject) => void;
}) {
  const [cat, C] = useState('all'),
    [query, Q] = useState(''),
    [all, A] = useState(false);
  const matches = projects.filter(
    (p) =>
      (cat === 'all' || cat === p.category) &&
      [p.title, p.subtitle, ...p.toolsUsed].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  const shown = all || query || cat !== 'all' ? matches : matches.slice(0, 3);
  return (
    <>
      <div className="toolbar">
        <div className="choices">
          {categories.map(([key, label]) => (
            <button
              key={key}
              aria-pressed={cat === key}
              onClick={() => {
                C(key);
                soundEngine.playClick();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input
            type="search"
            placeholder="작품·도구 검색…"
            aria-label="작품 검색"
            value={query}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
      </div>
      <div className="works">
        {shown.map((p, i) => (
          <button
            key={p.id}
            className="work"
            onClick={() => onSelectProject(p)}
            onMouseEnter={() => soundEngine.playHover()}
          >
            <span className="art">
              <img
                src={p.thumbnailUrl?.replace('hqdefault', 'mqdefault')}
                loading={i < 3 ? 'eager' : 'lazy'}
                width="320"
                height="180"
                alt=""
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src.includes('mqdefault')) img.src = p.thumbnailUrl!;
                  else img.hidden = true;
                }}
              />
              <span>
                <Play size={17} fill="currentColor" />
              </span>
            </span>
            <strong>{p.title.replace('[Sound Design] ', '').split(' - ')[0]}</strong>
            <span>{p.subtitle}</span>
          </button>
        ))}
      </div>
      {!shown.length && <p role="status">검색 결과가 없습니다.</p>}
      <div className="endrow">
        {matches.length > 3 && cat === 'all' && !query && (
          <button className="ghost" aria-expanded={all} onClick={() => A(!all)}>
            {all ? '대표작만 보기' : '작업물 ' + projects.length + '편 모두 보기'}
          </button>
        )}
        <a
          href="https://www.youtube.com/playlist?list=PLiDQe1dL5sFu2nkE2KD_ch_H1XRMxvpmK"
          target="_blank"
          rel="noreferrer"
        >
          YouTube 재생목록 <ArrowUpRight size={16} />
        </a>
      </div>
    </>
  );
}
