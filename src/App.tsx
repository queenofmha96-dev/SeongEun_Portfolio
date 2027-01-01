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
const Gear = lazy(() => import('./components/GearPortfolio'));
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
  const gear = hash === '#/projects/gear-survivor';
  const omg = hash === '#/projects/omg';
  const selected = projects.find((p) => hash === '#/work/' + p.id);
  useEffect(() => {
    const update = () => set(location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.title =
      (gear
        ? '기어 서바이벌 · 2인 게임 개발'
        : omg
          ? 'OMG · 게임 사운드 구현'
          : selected?.subtitle || '게임 사운드 디자이너') + ' | 양성은';
    const meta = document.querySelector('meta[name=description]');
    if (meta)
      meta.setAttribute(
        'content',
        selected?.description ||
          (omg || gear
            ? profile.experience.find((item) => item.portfolioHref === hash)!.description
            : profile.tagline),
      );
    if (omg || gear || selected) {
      window.dispatchEvent(new Event('stop-mixer'));
      document.querySelectorAll('audio,video').forEach((a) => (a as HTMLMediaElement).pause());
      soundEngine.videoOpen = !!selected;
    } else soundEngine.videoOpen = false;
    if (hash && !omg && !gear && !selected && !history.state?.work) {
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
  }, [hash, selected, omg, gear]);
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
  if (gear)
    return (
      <Suspense fallback="기어 서바이벌…">
        <Gear />
      </Suspense>
    );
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
            <a className="feature gear-project" id="gear-survivor" href="#/projects/gear-survivor">
              <div>
                <small>2인 개발 주도　/　Unity · AI 활용</small>
                <h3>
                  기어 서바이벌 <span>Gear Survivor</span>
                </h3>
                <p>
                  가방에 어떤 무기를 남길지 고민하며 미궁을 돌파하는 액션 게임입니다. AI 코딩 도구 Codex를
                  활용해 무기 합성, 층별 보상과 전투 효과를 구현하고 다듬고 있습니다.
                </p>
                <strong>
                  게임 화면과 개발 과정 보기 <ArrowUpRight size={18} />
                </strong>
              </div>
              <img
                loading="lazy"
                width="1600"
                height="900"
                src="/gear/boss.webp"
                alt="기어 서바이벌 마공학 미궁의 보스 등장 장면"
              />
            </a>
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
