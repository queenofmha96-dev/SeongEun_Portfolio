import { useRef, useState, useEffect } from 'react';
type Track = { buffer: AudioBuffer; gain: GainNode; name: string };
export default function Mixer() {
  const context = useRef<AudioContext | null>(null),
    sources = useRef<AudioBufferSourceNode[]>([]);
  const [tracks, T] = useState<Track[]>([]),
    [solo, S] = useState(-1),
    [muted, M] = useState<number[]>([]),
    [playing, P] = useState(false),
    [error, E] = useState('');
  const [time, U] = useState(0),
    start = useRef(0),
    frame = useRef(0),
    version = useRef(0);
  const length = Math.max(0, ...tracks.map((t) => t.buffer.duration));
  function stop() {
    cancelAnimationFrame(frame.current);
    sources.current.forEach((s) => {
      s.stop();
      s.disconnect();
    });
    sources.current = [];
    P(false);
  }
  useEffect(() => {
    window.addEventListener('stop-mixer', stop);
    return () => window.removeEventListener('stop-mixer', stop);
  }, []);
  useEffect(
    () => () => {
      version.current++;
      cancelAnimationFrame(frame.current);
      context.current?.close();
    },
    [],
  );
  useEffect(() => {
    tracks.forEach((t, i) =>
      t.gain.gain.setTargetAtTime(
        (solo >= 0 ? solo === i : !muted.includes(i)) ? 1 : 0,
        t.gain.context.currentTime,
        0.005,
      ),
    );
  }, [tracks, solo, muted]);
  async function load(files: File[]) {
    if (!files.length) return;
    const id = ++version.current;
    stop();
    T([]);
    S(-1);
    M([]);
    U(0);
    E('');
    if (files.length > 8 || files.reduce((n, f) => n + f.size, 0) > 60000000) {
      E('최대 8개, 합계 60MB까지 선택하세요.');
      return;
    }
    const c = (context.current ??= new AudioContext());
    try {
      const decoded: Track[] = [];
      for (const f of files) {
        const buffer = await c.decodeAudioData(await f.arrayBuffer());
        if (id !== version.current) return;
        if (buffer.duration > 180) throw Error();
        const gain = c.createGain();
        gain.connect(c.destination);
        decoded.push({ name: f.name, buffer, gain });
      }
      T(decoded);
      if (files.length === 2) S(0);
    } catch {
      if (id === version.current) E('3분 이내의 재생 가능한 오디오 파일을 선택하세요.');
    }
  }
  function play(at: number) {
    document.querySelector('audio')?.pause();
    stop();
    const c = context.current!;
    void c.resume();
    P(true);
    const when = c.currentTime + 0.04;
    start.current = when - at;
    for (const t of tracks) {
      if (t.buffer.duration <= at) continue;
      const s = c.createBufferSource();
      s.buffer = t.buffer;
      s.connect(t.gain);
      s.start(when, at);
      sources.current.push(s);
    }
    function tick() {
      const t = c.currentTime - start.current;
      if (t >= length) {
        stop();
        U(0);
        return;
      }
      U(Math.max(0, t));
      frame.current = requestAnimationFrame(tick);
    }
    tick();
  }
  return (
    <div className="mixer">
      <h3>A/B 비교와 레이어 믹서</h3>
      <p>
        같은 시점에서 시작하는 파일을 선택하세요. 두 파일은 A/B 전환, 세 개 이상은 개별 레이어로
        시작합니다. 파일은 이 브라우저에서만 재생됩니다.
      </p>
      <label>
        오디오 선택 (최대 8개 · 총 60MB)
        <input
          type="file"
          accept="audio/*"
          multiple
          onChange={(e) => load(Array.from(e.target.files || []))}
        />
      </label>
      <span role="status">{error}</span>
      {tracks.length > 0 && (
        <>
          <div className="actions">
            <button className="primary" onClick={() => (playing ? stop() : play(time))}>
              {playing ? '일시정지' : '재생'}
            </button>
            <button
              className="ghost"
              onClick={() => {
                S(-1);
                M([]);
              }}
            >
              전체 믹스
            </button>
            <span>
              {time.toFixed(1)} / {length.toFixed(1)}초
            </span>
          </div>
          <input
            aria-label="재생 위치"
            type="range"
            max={length}
            step=".01"
            value={time}
            onChange={(e) => {
              U(+e.target.value);
              if (playing) play(+e.target.value);
            }}
          />
          {tracks.map((t, i) => (
            <div className="choices" key={i}>
              <button aria-pressed={solo === i} onClick={() => S(i)}>
                {String.fromCharCode(65 + i)} 단독
              </button>
              <button
                aria-pressed={solo < 0 && muted.includes(i)}
                onClick={() => {
                  S(-1);
                  M(muted.includes(i) ? muted.filter((n) => n !== i) : [...muted, i]);
                }}
              >
                음소거
              </button>
              <span>{t.name}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
