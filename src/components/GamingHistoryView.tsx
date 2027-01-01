import { useState, useMemo } from 'react';
import {
  RefreshCw,
  ArrowUpRight,
  LayoutGrid,
  Monitor,
  Gamepad2,
  Smartphone,
  Joystick,
  Computer,
} from 'lucide-react';
import { PLAYED_GAMES_LIST, type PlayedGameItem } from '../data/playedGamesData';
import { useSteam, type Recent } from './useSteam';
const platform = {
  steam: 'Steam',
  ps5: 'PlayStation',
  switch: 'Switch',
  mobile: '모바일',
  other: 'PC · 기타',
};
const plans = [['무한대', '이동 중 도시 소음과 전투 신호의 우선순위는 어떻게 바뀔까?']];
const names: Record<string, string> = {
  '4162040': '젠레스 존 제로',
  '2073620': '아레나 브레이크아웃 인피니트',
  '391540': '언더테일',
};
const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();
function merge(recent: Recent[]) {
  const map = new Map(PLAYED_GAMES_LIST.map((g) => [(g.platform || 'steam') + g.appId, g]));
  for (const g of recent) {
    const k = 'steam' + g.appId;
    const old = map.get(k);
    const entry: PlayedGameItem = old || {
      appId: g.appId,
      name: names[g.appId] || g.name,
      nameEn: g.name,
      genre: 'PC 게임',
      headerImg:
        g.appId === '4162040'
          ? 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4162040/860a6637064d53914ceb2f5c5907b0ce0214627c/capsule_616x353_alt_assets_5.jpg?t=1797493626'
          : undefined,
      tag: 'Steam',
      audioFocus: '',
      steamUrl: 'https://store.steampowered.com/app/' + g.appId,
    };
    map.set(k, { ...entry, hoursPlayed: g.hoursTotal ?? entry.hoursPlayed });
  }
  return [...map.values()];
}
const empty: Recent[] = [];
const platforms = [
  ['', '전체 기록', LayoutGrid],
  ['steam', 'Steam', Monitor],
  ['other', 'PC · 기타', Computer],
  ['ps5', 'PlayStation', Gamepad2],
  ['switch', 'Switch', Joystick],
  ['mobile', '모바일', Smartphone],
] as const;
const extras = [
  [0, '최근 Steam'],
  [2, '사운드 노트'],
  [3, '플레이 예정'],
] as const;
const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
export function GamingHistoryView() {
  const { data, status, refresh } = useSteam();
  const recent = status === 'private' ? empty : data.games;
  const list = useMemo(() => merge(recent), [recent]);
  const [tab, T] = useState(1),
    [q, Q] = useState(''),
    [pf, P] = useState(''),
    [genre, G] = useState(''),
    [limit, L] = useState(9),
    [sort, S] = useState('default');
  const collection = useMemo(() => {
    if (tab === 0)
      return recent.map((g) =>
        list.find((i) => i.appId === g.appId && (i.platform || 'steam') === 'steam')!,
      );
    const rows = list.filter(
      (g) =>
        (tab !== 2 || g.audioFocus) &&
        (!pf || pf === (g.platform || 'steam')) &&
        (!genre || genre === g.genre) &&
        norm([g.name, g.nameEn, g.genre, g.audioFocus].join(' ')).includes(norm(q)),
    );
    if (sort === 'time') rows.sort((a, b) => (b.hoursPlayed ?? -1) - (a.hoursPlayed ?? -1));
    if (sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    return rows;
  }, [tab, q, pf, genre, sort, list, recent]);
  const state = {
    loading: 'Steam 조회 중…',
    synced: 'Steam 기록 동기화 완료',
    failed: '연결 실패 · 저장된 기록',
    private: '비공개 프로필',
  }[status];
  return (
    <div className="library">
      <div className="platforms" role="group" aria-label="플랫폼별 플레이 기록">
        {platforms.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-pressed={tab === 1 && pf === id}
            onClick={() => {
              T(1);
              P(id);
              Q('');
              G('');
              L(9);
              S('default');
            }}
          >
            <Icon size={20} />
            <span>{label}</span>
            <strong>
              {id ? list.filter((g) => (g.platform || 'steam') === id).length : list.length}
              <small>개</small>
            </strong>
          </button>
        ))}
      </div>
      <div className="steam-summary">
        {status !== 'private' && data.libraryHours != null && (
          <div className="steam-total">
            <span>Steam 전체 누적 플레이 시간</span>
            <strong>
              {fmt.format(data.libraryHours)}
              <small> 시간</small>
            </strong>
            <p>무료 플레이 게임 포함</p>
          </div>
        )}
        <div className="sync">
          <div role="status">
            <strong data-state={status}>{state}</strong>
            {status !== 'private' && (
              <small>
                최근 활동 확인　
                {new Date(data.updatedAt).toLocaleString('ko-KR', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </small>
            )}
          </div>
          <a
            href="https://steamcommunity.com/profiles/76561198177113007/"
            target="_blank"
            rel="noreferrer"
          >
            Steam 프로필 ↗
          </a>
          <button
            className="icon"
            aria-label="Steam 새로고침"
            disabled={status === 'loading'}
            onClick={refresh}
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>
      <div className="game-nav">
        <h3 aria-live="polite">
          {tab === 1
            ? platforms.find(([id]) => id === pf)?.[1] || '전체 기록'
            : extras.find(([id]) => id === tab)?.[1]}{' '}
          <span>{tab === 3 ? plans.length : collection.length}개</span>
        </h3>
        <div className="choices">
          {extras.map(([id, title]) => (
            <button
              key={id}
              aria-pressed={tab === id}
              onClick={() => {
                T(tab === id ? 1 : id);
                Q('');
                P('');
                G('');
                L(9);
                S('default');
              }}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      {tab === 3 ? (
        <div className="rows">
          {plans.map(([name, note]) => (
            <article key={name}>
              <a href="https://www.anantagame.com/fab/kr/" target="_blank" rel="noreferrer">
                <img
                  className="planned-cover"
                  loading="lazy"
                  src="https://www.anantagame.com/images/20260826/1787735779998_8b00b80580.jpg"
                  alt="무한대 공식 사이트"
                  width="480"
                  height="270"
                />
              </a>
              <small>플레이 예정 · 관찰할 질문</small>
              <h3>{name}</h3>
              <p>{note}</p>
            </article>
          ))}
        </div>
      ) : (
        <>
          {tab === 0 ? (
            <p>최근 2주 플레이 시간순 · Steam 공개 기록을 약 30분마다 확인합니다.</p>
          ) : (
            <div className="filters" onChange={() => L(9)}>
              <input
                type="search"
                placeholder="게임 이름 또는 사운드 검색…"
                aria-label="게임 검색"
                value={q}
                onChange={(e) => {
                  L(9);
                  Q(e.target.value);
                }}
              />

              <select aria-label="장르" value={genre} onChange={(e) => G(e.target.value)}>
                <option value="">모든 장르</option>
                {[...new Set(list.map((g) => g.genre))].sort().map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <select aria-label="정렬" value={sort} onChange={(e) => S(e.target.value)}>
                <option value="default">기본 순서</option>
                <option value="time">플레이 시간순</option>
                <option value="name">이름순</option>
              </select>
            </div>
          )}
          {!collection.length && (
            <p role="status">
              {tab === 0 ? '표시할 공개 활동이 없습니다.' : '조건에 맞는 게임이 없습니다.'}
            </p>
          )}
          <div className="rows">
            {collection.slice(0, limit).map((g) => {
              const r = recent.find((a) => a.appId === g.appId);
              const image =
                g.headerImg ||
                ((!g.platform || g.platform === 'steam') && /^\d+$/.test(g.appId)
                  ? 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' +
                    g.appId +
                    '/header.jpg'
                  : null);
              return (
                <article key={(g.platform || 'steam') + g.appId}>
                  {image && (
                    <img
                      className="game-cover"
                      width="320"
                      height="180"
                      alt=""
                      loading="lazy"
                      src={image}
                      decoding="async"
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        img.dataset.fit =
                          img.naturalWidth / img.naturalHeight < 1.32 ? 'portrait' : 'wide';
                      }}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (/^\d+$/.test(g.appId) && !img.dataset.retried) {
                          img.dataset.retried = '1';
                          img.src =
                            'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/' +
                            g.appId +
                            '/capsule_231x87.jpg';
                          return;
                        }
                        img.hidden = true;
                      }}
                    />
                  )}
                  <small>
                    {g.appId.startsWith('pc-') ? 'PC · 비 Steam' : platform[g.platform || 'steam']}　/　
                    {g.genre}
                  </small>
                  <h3>
                    {g.steamUrl ? (
                      <a href={g.steamUrl} target="_blank" rel="noreferrer">
                        {g.name} <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      g.name
                    )}
                  </h3>
                  {tab === 2 ? (
                    <p>{g.audioFocus}</p>
                  ) : (
                    <div className="playtime">
                      {tab === 0 && r?.hours2wk != null && <b>최근 2주 {fmt.format(r.hours2wk)}시간　</b>}
                      {g.hoursPlayed != null
                        ? '누적 ' + fmt.format(g.hoursPlayed) + '시간'
                        : '플레이 기록'}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {collection.length > limit && (
            <button className="ghost" onClick={() => L(limit + 12)}>
              더 보기 · {limit} / {collection.length}
            </button>
          )}
        </>
      )}
    </div>
  );
}
