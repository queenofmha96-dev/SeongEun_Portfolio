import { lazy, Suspense, useState, useEffect, useRef, type ReactNode } from 'react';
import { ArrowUpRight, Play, Pause, Printer, ArrowUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ProjectsView } from './components/ProjectsView';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import {
  INITIAL_PROJECTS as projects,
  INITIAL_PROFILE as profile,
  INITIAL_SFX_PRESETS,
} from './data/portfolioData';
import { soundEngine } from './utils/soundEngine';
import peaks from './data/clearPeaks.json';
import './studio.css';
const Omg = lazy(() => import('./components/OmgPortfolio').then((m) => ({ default: m.OmgPortfolio })));
const Profile = lazy(() => import('./components/ProfileView').then((m) => ({ default: m.ProfileView })));
const Games = lazy(() =>
  import('./components/GamingHistoryView').then((m) => ({ default: m.GamingHistoryView })),
);
const Letter = lazy(() =>
  import('./components/CoverLetterSection').then((m) => ({ default: m.CoverLetterSection })),
);
const Lab = lazy(() => import('./components/SfxLabView').then((m) => ({ default: m.SfxLabView })));
const Mixer = lazy(() => import('./components/Mixer'));
function Block({
  id,
  num,
  title,
  children,
}: {
  id: string;
  num: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="blockarea" id={id}>
      <div className="sectiontitle">
        <span>{num}.</span>
        <h2>{title}</h2>
      </div>
      <Suspense fallback={<p role="status">불러오는 중…</p>}>{children}</Suspense>
    </section>
  );
}
function Sample() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, set] = useState(false),
    [position, seek] = useState(0),
    [failed, error] = useState(false);
  return (
    <div className="sample">
      <audio
        ref={audio}
        preload="none"
        src="/omg/omg_clearsound_trim.mp4"
        onPlay={() => {
          window.dispatchEvent(new Event('stop-mixer'));
          set(true);
          soundEngine.videoOpen = true;
        }}
        onPause={() => {
          set(false);
          soundEngine.videoOpen = false;
        }}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime / e.currentTarget.duration || 0)}
      />
      <button
        className="listen"
        aria-label={playing ? '샘플 일시정지' : 'OMG 클리어 사운드 듣기'}
        onClick={() => {
          const a = audio.current!;
          if (a.paused) a.play().catch(() => error(true));
          else a.pause();
        }}
      >
        {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
      </button>
      <div>
        <span>{failed ? '재생할 수 없습니다' : 'OMG　/　클리어 사운드'}</span>
        <svg aria-hidden="true" viewBox="0 0 496 72" preserveAspectRatio="none">
          {peaks.map((v, i) => {
            const h = Math.max(1, 34 * Math.sqrt(v / 435));
            return (
              <path
                key={i}
                d={'M' + (i * 4 + 1) + ' ' + (36 - h) + 'v' + 2 * h}
                strokeWidth="2.3"
                stroke={i / 124 < position ? 'white' : '#46dcec'}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
function Extra({ label, children }: { label: string; children: ReactNode }) {
  const [open, set] = useState(false);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>{label}</summary>
      {open && <Suspense fallback="불러오는 중…">{children}</Suspense>}
    </details>
  );
}
export default function App() {
  const [hash, set] = useState(location.hash);
  const omg = hash === '#/projects/omg';
  const selected = projects.find((p) => hash === '#/work/' + p.id);
  useEffect(() => {
    const update = () => set(location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.title =
      (omg ? 'OMG · 게임 사운드 구현' : selected?.subtitle || '게임 사운드 디자이너') + ' | 양성은';
    const meta = document.querySelector('meta[name=description]');
    if (meta)
      meta.setAttribute(
        'content',
        selected?.description ||
          (omg
            ? profile.experience.find((item) => item.portfolioHref === '#/projects/omg')!.description
            : profile.tagline),
      );
    if (omg || selected) {
      window.dispatchEvent(new Event('stop-mixer'));
      document.querySelectorAll('audio,video').forEach((a) => (a as HTMLMediaElement).pause());
      soundEngine.videoOpen = !!selected;
    } else soundEngine.videoOpen = false;
    if (hash && !omg && !selected && !history.state?.work) {
      if (
        ![
          '#home',
          '#contact',
          '#project-experience',
          '#director-stats',
          '#development',
          '#gear-survivor',
          '#showcase-reel',
          '#gaming-history',
          '#cover-letter',
        ].includes(hash)
      )
        return;
      const jump = () => {
        // Sections above the library expand as their lazy modules mount.
        if (
          ['#gaming-history', '#cover-letter', '#contact'].includes(hash) &&
          (!document.getElementById('project-experience') ||
            !document.querySelector('#gaming-history .platforms'))
        )
          return false;
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'instant' });
        return !!el;
      };
      if (!jump()) {
        const observer = new MutationObserver(() => {
          if (jump()) observer.disconnect();
        });
        observer.observe(document.body, { subtree: true, childList: true });
        return () => observer.disconnect();
      }
    }
  }, [hash, selected, omg]);
  function play(p: (typeof projects)[number]) {
    history.pushState({ work: true }, '', '#/work/' + p.id);
    set(location.hash);
  }
  function close() {
    if (history.state?.work) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      set('');
    }
  }
  if (omg)
    return (
      <Suspense fallback="OMG…">
        <Omg />
      </Suspense>
    );
  return (
    <>
      <a className="skip" href="#showcase-reel">
        작업물로 건너뛰기
      </a>
      <Navbar />
      <main id="home">
        <div className="hero">
          <div className="wrap intro">
            <div>
              <p className="kicker">Game Sound Designer</p>
              <h1>
                양성은 <span>SEONGEUN</span>
              </h1>
              <p className="pitch">
                전투의 타격감부터 플레이에 반응하는 소리까지.
                <br />
                게임 효과음을 디자인하고 엔진에 구현합니다.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => play(projects[0])}>
                  <Play size={17} fill="currentColor" />
                  대표작 재생
                </button>
                <button className="ghost" onClick={() => window.print()}>
                  <Printer size={16} />
                  이력서 PDF
                </button>
              </div>
            </div>
            <Sample />
          </div>
        </div>
        <div className="wrap">
          <Block id="showcase-reel" num="01" title="사운드 리디자인">
            <ProjectsView projects={projects} onSelectProject={play} />
          </Block>
          <Block id="development" num="02" title="게임 개발 프로젝트">
            <a className="feature" href="#/projects/omg">
              <div>
                <small>2026 — 현재　/　협업 프로젝트</small>
                <h3>
                  OMG<span>.</span>
                </h3>
                <p>
                  우주 청소 게임의 UI, 중력총, 사망·리스폰 사운드를 제작하고 Unreal Engine의 MetaSounds로
                  구현했습니다.
                </p>
                <strong>
                  영상과 구현 과정 보기 <ArrowUpRight size={18} />
                </strong>
              </div>
              <img
                width="640"
                height="360"
                loading="lazy"
                src="/omg/gravitygun.jpg"
                alt="OMG 게임에서 중력총으로 중력장을 생성한 장면"
              />
            </a>
            <article className="gear-project" id="gear-survivor">
              <div>
                <small>개발 진행 중　/　2인 팀</small>
                <h3>
                  기어 서바이벌 <span>Gear Survivor</span>
                </h3>
              </div>
              <div>
                <strong>2인 팀 개발 주도</strong>
                <p>
                  게임 개발을 주도하고 있습니다. 직접 만든 게임의 플레이 장면을 활용해 사운드 디자인
                  작업을 포트폴리오에 담을 예정입니다.
                </p>
              </div>
            </article>
            <Extra label="SFX Lab · 효과음 직접 조절하기">
              <Lab presets={INITIAL_SFX_PRESETS} />
              <Mixer />
            </Extra>
          </Block>
          <Block id="director-stats" num="03" title="프로필과 경력">
            <Profile profile={profile} />
          </Block>
          <Block id="gaming-history" num="04" title="게임 플레이 기록">
            <Games />
          </Block>
          <Block id="cover-letter" num="05" title="자기소개">
            <p className="bio">
              게임 속 움직임과 조작에 소리로 답하는 사운드 디자이너 양성은입니다. 폴리 녹음부터 인터랙티브
              오디오 구현까지 작업하며, 한국어와 중국어로 협업할 수 있습니다.
            </p>
            <Extra label="자기소개서 전문 읽기">
              <Letter />
            </Extra>
          </Block>
          <div className="contact" id="contact">
            <a href={'mailto:' + profile.email}>{profile.email} ↗</a>
            <a href="#home" aria-label="맨 위로">
              <ArrowUp />
            </a>
          </div>
        </div>
      </main>
      {selected && <VideoPlayerModal project={selected} onClose={close} />}
    </>
  );
}
