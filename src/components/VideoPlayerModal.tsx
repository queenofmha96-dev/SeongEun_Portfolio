import { useRef, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { SoundProject } from '../types';
export function VideoPlayerModal({
  project: p,
  onClose,
}: {
  project: SoundProject;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [msg, set] = useState('링크 복사');
  useEffect(() => {
    const el = ref.current!,
      trigger = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="screening"
      aria-labelledby="film"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div>
        <div className="filmbar">
          <small>개인 사운드 리디자인　/　{p.releaseYear}</small>
          <button className="icon" aria-label="영상 닫기" onClick={onClose}>
            <X />
          </button>
        </div>
        <iframe
          title={p.title}
          src={p.videoUrl + '?autoplay=1&playsinline=1&rel=0'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <div className="filmtext">
          <h2 id="film">{p.title.replace('[Sound Design] ', '')}</h2>
          <p>{p.description}</p>
          <dl>
            <dt>담당</dt>
            <dd>{p.role.join(' · ')}</dd>
            <dt>사용 도구</dt>
            <dd>{p.toolsUsed.join(' · ')}</dd>
          </dl>
          <h3>작업 포인트</h3>
          <ul>
            {p.soundHighlights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <div className="endrow">
            <button
              className="ghost"
              aria-live="polite"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href);
                  set('복사 완료');
                } catch {
                  window.prompt('링크 복사', location.href);
                }
              }}
            >
              {msg}
            </button>
            <a href={p.videoUrl.replace('embed/', 'watch?v=')} target="_blank" rel="noreferrer">
              YouTube에서 열기 ↗
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
