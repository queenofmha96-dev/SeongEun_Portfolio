import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Maximize2, Play, X } from 'lucide-react';
import { OMG_VIDEOS, OMG_BLUEPRINTS } from '../data/omgMedia';
import { OMG_SOUND_SCOPE } from '../data/omgSoundScope';
import clips from '../data/omgClips.json';
import './omg.css';

type Preview = { src: string; title: string };
const chapters = [
  [
    [0, '미션 완료'],
    [1.4, '기록과 점수'],
    [3.7, '별 표시'],
  ],
  [
    [0, '메뉴'],
    [15, '중력총 조작'],
    [22, '중력장 전개'],
    [29, '중력장 유지'],
  ],
  [
    [0, '첫 번째 낙하'],
    [3.4, '리스폰'],
    [7, '두 번째 낙하'],
  ],
] as const;
const labels = ['클리어 UI', '중력총', '리스폰'];
function clock(s: number) {
  return '0:' + String(Math.floor(s)).padStart(2, '0');
}
function Clip({ index, active, open }: { key?:string; index: number; active: boolean; open: (p: Preview) => void }) {
  const item = OMG_VIDEOS[index],
    scope = OMG_SOUND_SCOPE[index],
    clip = clips[index];
  const video = useRef<HTMLVideoElement>(null);
  const [time, set] = useState(0);
  const [warning, warn] = useState(false);
  useEffect(() => {
    if (!active) video.current?.pause();
  }, [active]);
  function seek(at: number) {
    const v = video.current!;
    v.currentTime = at;
    warn(false);
    v.play().catch((e) => {
      if (e.name !== 'AbortError') warn(true);
    });
  }
  return (
    <div className="clip" hidden={!active}>
      <div>
        <video
          playsInline
          controls
          ref={video}
          preload="none"
          src={item.src}
          poster={clip.poster}
          aria-label={item.title}
          onTimeUpdate={(e) => set(e.currentTarget.currentTime)}
          onError={() => warn(true)}
        />
        <div className="trace">
          <span>{clock(time)}</span>
          <div>
            <svg aria-hidden="true" viewBox="0 0 640 100" preserveAspectRatio="none">
              {clip.peaks.map((v, i) => (
                <path
                  key={i}
                  stroke={i / 160 < time / clip.duration ? '#73efff' : '#446c84'}
                  strokeWidth="2.6"
                  d={'M' + (i * 4 + 1) + ' ' + (50 - v * 0.48) + 'v' + Math.max(3, v * 0.96)}
                />
              ))}
            </svg>
            <input
              type="range"
              aria-label={item.title + ' 재생 위치'}
              min="0"
              step=".05"
              max={clip.duration}
              value={Math.min(clip.duration, time)}
              onChange={(e) => {
                video.current!.currentTime = +e.target.value;
                set(+e.target.value);
              }}
            />
          </div>
          <span>{clock(clip.duration)}</span>
        </div>
        {warning && <a href={item.src}>영상 파일 직접 열기 ↗</a>}
      </div>
      <div className="listen-notes">
        <small>청취 포인트</small>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <div className="cue-list">
          {chapters[index].map(([at, title]) => (
            <button key={at} onClick={() => seek(at)}>
              <Play size={13} />
              <time>{clock(at)}</time>
              {title}
            </button>
          ))}
        </div>
        <button
          className="sheet"
          onClick={() => {
            video.current?.pause();
            open({ src: item.sheetSrc, title: item.sheetTitle });
          }}
        >
          <Maximize2 size={16} /> {item.sheetTitle} 확대
        </button>
      </div>
      <details>
        <summary>담당 사운드 목록 · {scope.items.length}개</summary>
        <dl>
          {scope.items.map((x) => (
            <div key={x.asset}>
              <dt>{x.use}</dt>
              <dd>{x.asset}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
function Viewer({ src, title, close }: Preview & { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, Z] = useState(false);
  useEffect(() => {
    const el = ref.current!,
      before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = before;
    };
  }, []);
  return (
    <dialog
      className="sheets"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close();
      }}
    >
      <div>
        <div className="filmbar">
          <strong>{title}</strong>
          <button onClick={() => Z(!zoom)}>{zoom ? '화면 맞춤' : '2배 확대'}</button>
          <button className="icon" onClick={close} aria-label="닫기">
            <X />
          </button>
        </div>
        <div className="sheet-scroll">
          <img src={src} alt={title} className={zoom ? 'zoomed' : ''} />
        </div>
      </div>
    </dialog>
  );
}
export function OmgPortfolio() {
  const [index, I] = useState(1);
  const [preview, open] = useState<Preview | null>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('omg-title')?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="omg">
      <header className="mast">
        <div className="wrap bar">
          <a href="#development">
            <ArrowLeft size={17} /> 포트폴리오
          </a>
          <span>SEONGEUN　/　GAME AUDIO</span>
        </div>
      </header>
      <main className="wrap">
        <div className="omg-lead">
          <div>
            <small>2026 — 현재　·　게임 개발 협업</small>
            <h1 id="omg-title" tabIndex={-1}>
              OMG<span>.</span>
            </h1>
          </div>
          <div>
            <h2>우주 청소 게임의 소리를 만들다</h2>
            <p>
              사운드 팀에서 UI와 중력총, 플레이어의 사망·리스폰을 맡았습니다. 효과음을 제작하고 Unreal
              Engine의 MetaSounds로 구현한 뒤 게임 안에서 볼륨을 조절했습니다.
            </p>
          </div>
        </div>
        <section aria-label="게임 플레이 영상">
          <div className="omg-tabs">
            {[1, 0, 2].map((n, i) => (
              <button key={n} aria-pressed={index === n} onClick={() => I(n)}>
                <span>0{i + 1}</span> {labels[n]}
              </button>
            ))}
          </div>
          {OMG_VIDEOS.map((item, i) => (
            <Clip key={item.src} index={i} active={index === i} open={open} />
          ))}
        </section>
        <section className="blockarea">
          <div className="sectiontitle">
            <span>01.</span>
            <h2>소리로 구분한 게임 상태</h2>
          </div>
          <p className="omg-story">
            우주에서 청소를 한다는 설정에는 가벼운 유머와 차분함이 함께 있습니다. 이 분위기를 살리기 위해
            날카로운 소리를 줄이고 둥글고 부드러운 질감을 중심으로 잡았습니다.
          </p>
          <div className="states">
            {[
              [
                '생성',
                'Create',
                '중력장과 반중력장이 만들어지는 순간을 각각의 시작음으로 구분했습니다.',
              ],
              [
                '유지',
                'Loop',
                '장이 남아 있는 동안 반복되는 소리를 별도로 만들었습니다. 물체가 튕길 때는 충돌음이 더해집니다.',
              ],
              [
                '소멸',
                'Disappear',
                '장이 사라지는 시점에도 효과음을 배치해 지속음이 끝나는 순간을 알렸습니다.',
              ],
            ].map(([title, tag, desc]) => (
              <article key={title}>
                <small>{tag}</small>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="blockarea">
          <div className="sectiontitle">
            <span>02.</span>
            <h2>MetaSounds 구현</h2>
          </div>
          <div className="diagrams">
            {[OMG_BLUEPRINTS[2], OMG_BLUEPRINTS[1], OMG_BLUEPRINTS[0]].map((item) => (
              <article key={item.src}>
                <button
                  aria-label={item.title + ' 그래프 확대'}
                  onClick={() => {
                    document.querySelectorAll('video').forEach((v) => v.pause());
                    open(item);
                  }}
                >
                  <img src={item.src} alt={item.title + ' 메타사운드'} loading="lazy" />
                  <Maximize2 size={18} />
                </button>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>
        <div className="omg-end">
          <a href="#project-experience">
            <ArrowLeft size={16} /> 프로젝트 이력
          </a>
          <a href="mailto:queenofmha96@gmail.com">
            프로젝트 문의 <ArrowUpRight size={16} />
          </a>
        </div>
      </main>
      {preview && <Viewer {...preview} close={() => open(null)} />}
    </div>
  );
}
