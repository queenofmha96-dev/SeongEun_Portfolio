import { useState, useEffect, useRef } from 'react';
import { AudioLines, Volume2, VolumeX, Menu, X, Languages } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
const links = [
  ['showcase-reel', '작업물'],
  ['development', '개발 프로젝트'],
  ['director-stats', '프로필'],
  ['gaming-history', '게임 기록'],
  ['cover-letter', '자기소개'],
];
export function Navbar() {
  const [panel, set] = useState(''),
    [muted, mute] = useState(soundEngine.getIsMuted()),
    [volume, V] = useState(soundEngine.getVolume());
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => soundEngine.subscribe(mute), []);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) set('');
    };
    const escape = (e: KeyboardEvent) => {
      if (panel && e.key === 'Escape') {
        set('');
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [panel]);
  function toggle(key: string) {
    trigger.current = document.activeElement as HTMLElement;
    set(panel === key ? '' : key);
  }
  const nav = links.map(([id, label]) => (
    <a
      key={id}
      href={'#' + id}
      onMouseEnter={() => soundEngine.playHover()}
      onClick={() => {
        soundEngine.playClick();
        set('');
      }}
    >
      {label}
    </a>
  ));
  return (
    <header className="mast" ref={header}>
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => set('')}>
          <AudioLines size={31} /> SEONGEUN
        </a>
        <nav>{nav}</nav>
        <div className="controls">
          <button
            className="icon"
            aria-label="English / 中文 소개"
            aria-expanded={panel === 'language'}
            onClick={() => toggle('language')}
          >
            <Languages size={19} />
          </button>
          <button
            className="icon"
            aria-label="UI 효과음 설정"
            aria-expanded={panel === 'audio'}
            onClick={() => toggle('audio')}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>SFX {muted ? 'OFF' : 'ON'}</span>
          </button>
          <button
            className="icon mobile"
            aria-label={panel === 'menu' ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={panel === 'menu'}
            onClick={() => toggle('menu')}
          >
            {panel === 'menu' ? <X /> : <Menu />}
          </button>
        </div>
        {panel && (
          <div className="popover">
            {panel === 'menu' ? (
              nav
            ) : panel === 'audio' ? (
              <>
                <button className="ghost" aria-pressed={!muted} onClick={() => soundEngine.toggleMute()}>
                  UI 효과음 {muted ? '켜기' : '끄기'}
                </button>
                <label>
                  효과음 볼륨 · {Math.round(volume * 100)}%
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step=".01"
                    value={volume}
                    onChange={(e) => {
                      V(+e.target.value);
                      soundEngine.setVolume(+e.target.value);
                    }}
                  />
                </label>
              </>
            ) : (
              <>
                <p lang="en">
                  <b>Seongeun Yang · Game Sound Designer</b>
                  <br />I design combat, UI and Foley sounds and implement interactive audio in games.
                </p>
                <p lang="zh-Hans">
                  <b>游戏音效设计师</b>
                  <br />
                  我负责战斗音效、界面音效、拟音制作及游戏引擎中的交互音频实现。可用中文和韩文沟通。
                </p>
                <a href="#showcase-reel" onClick={() => set('')}>
                  Selected work / 作品
                </a>
                <a href="#/projects/omg">Game implementation / 游戏音频实现 ↗</a>
                <a href="#contact" onClick={() => set('')}>
                  Contact / 联系方式
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
