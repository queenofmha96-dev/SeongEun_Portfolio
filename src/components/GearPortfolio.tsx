import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Maximize2, X } from 'lucide-react';
import './gear.css';

const shots = [
  [
    'boss',
    '보스 등장',
    '붉은 코어를 단 기계 보스가 모습을 드러내는 장면',
    '챕터마다 네 층을 탐사한 뒤 다섯 번째 층에서 보스와 만납니다. 첫 챕터인 마공학 미궁에서 마공학 파수기가 등장하는 순간입니다.',
  ],
  [
    'battle',
    '미궁 전투',
    '지하묘지에서 캐릭터 주변에 붉은 공격 범위가 표시된 모습',
    '망자의 지하묘지 전투입니다. 무기가 자동으로 적을 공격하는 동안 플레이어는 바닥의 붉은 표시를 보고 회피할 방향을 정합니다.',
  ],
  [
    'bag',
    '가방',
    '가방에서 총의 능력치와 강화석 소켓을 확인하는 화면',
    '가방에서 무기를 선택하면 능력치와 강화석 소켓을 함께 볼 수 있습니다. 선택한 권총에는 강화석을 두 개까지 장착할 수 있습니다.',
  ],
  [
    'select',
    '무기 선택',
    '미궁 진입 전 가방과 시작 무기 후보를 보여 주는 화면',
    '미궁에 들어가기 전 첫 무기를 고릅니다. 여기서 고른 무기를 중심으로 탐사 중 얻은 무기와 인챈트를 조합합니다.',
  ],
  [
    'guild',
    '길드',
    '중앙의 포털과 캐릭터가 보이는 길드 내부',
    '탐사를 준비하는 길드입니다. 이곳에서 출발해 마공학 미궁, 키메라 연구소 유적, 망자의 지하묘지를 탐사합니다.',
  ],
];

export default function GearPortfolio() {
  const [index, select] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [id, label, alt, caption] = shots[index];
  const src = '/gear/' + id + '.webp';
  return (
    <div className="gear-page wrap">
      <header>
        <a href="#gear-survivor">
          <ArrowLeft size={18} />
          개발 프로젝트로
        </a>
        <span>2인 팀 · 개발 진행 중</span>
      </header>
      <main>
        <div className="gear-intro">
          <div>
            <small>GEAR SURVIVOR　/　UNITY 2D</small>
            <h1>기어 서바이벌</h1>
            <p>
              가방에 한 칸만 남았다면 새 무기를 챙길까, 같은 무기를 모아 합성할까? 기어 서바이벌은 이런
              선택이 다음 전투를 바꾸는 픽셀 아트 액션 게임입니다.
            </p>
            <p>
              저는 2인 팀의 개발을 주도하고 있습니다. 무기가 자동으로 공격하는 동안 플레이어가 이동과
              회피에 집중할 수 있도록, 장비를 고르는 과정과 전투 중에 보여 줄 정보를 다듬었습니다.
            </p>
            <p>
              <b>AI 활용</b>　제가 게임 규칙과 테스트 조건을 정하고, AI 코딩 도구인 Codex와 함께 Unity에서
              기능을 구현하고 오류를 수정했습니다.
            </p>
          </div>
          <figure>
            <button
              className="gear-frame"
              aria-label={label + ' 화면 확대'}
              onClick={() => viewer.current?.showModal()}
            >
              <img src={src} alt={alt} width="1600" height="900" />
              <Maximize2 size={34} />
            </button>
            <nav aria-label="게임 장면 선택">
              {shots.map(([key, name], i) => (
                <button key={key} aria-pressed={index === i} onClick={() => select(i)}>
                  {name}
                </button>
              ))}
            </nav>
            <figcaption aria-live="polite">
              {caption}
              <span>
                Unity 개발 빌드에서 촬영했습니다. 일부 장면은 촬영용으로 장비와 전투 조건을 설정했습니다.
              </span>
            </figcaption>
          </figure>
          <dialog ref={viewer} aria-label={label + ' 확대 화면'}>
            <form method="dialog">
              <button>
                <X size={20} />
                닫기
              </button>
            </form>
            <img src={src} alt={alt} />
          </dialog>
        </div>
        <section>
          <h2>
            <small>01</small>직접 설계하고 다듬은 부분
          </h2>
          <div className="gear-columns">
            <article>
              <small>INVENTORY</small>
              <h3>가방에서 바로 비교하는 강화 결과</h3>
              <p>
                무기를 3성까지 합성할 수 있게 하고 합성 확률을 조정했습니다. 가방에서 아이템을 끌어 옮길
                때 선택한 소켓을 크게 보여 주고, 강화 전후의 수치를 비교하기 쉽게 바꿨습니다.
              </p>
            </article>
            <article>
              <small>PROGRESSION</small>
              <h3>다음 층을 준비하는 보상</h3>
              <p>
                계단을 오를 때 1·3층에서는 무기에 효과를 더하는 인챈트를, 2·4층에서는 장비를 받도록
                구성했습니다. 미궁에서 얻는 강화석 등급은 챕터에 따라 달라지고 상점에서는 기본 등급을 살
                수 있게 했습니다.
              </p>
            </article>
            <article>
              <small>COMBAT</small>
              <h3>공격이 닿기 전에 보이는 위험</h3>
              <p>
                자동 공격이 겹쳐도 보스가 어느 방향을 휩쓸지 읽을 수 있도록 공격 예고와 보스별 휩쓸기
                효과를 다듬었습니다. 권투 무기에는 뒤쪽의 적을 타격하는 충격파를 추가했습니다.
              </p>
            </article>
          </div>
        </section>
        <section>
          <h2>
            <small>02</small>효과가 발동하지 않은 이유 찾기
          </h2>
          <div className="gear-columns">
            <article>
              <small>테스트 환경</small>
              <h3>조합을 재현하는 테스트방</h3>
              <p>
                일반 플레이에서는 원하는 조합이 나올 때까지 기다려야 했습니다. Unity 에디터에 전용
                테스트방을 만들고, 포탑과 인챈트 41종을 원하는 대로 조합해 연계 효과를 확인할 수 있게
                했습니다.
              </p>
            </article>
            <article>
              <small>팀 검증 기록 · 2026.12.17</small>
              <h3>623개 조합을 30초씩 검사</h3>
              <p>
                적 100명을 대상으로 인챈트 네 개씩을 조합해 효과가 실제로 발동했는지 기록했습니다. 첫
                검사에서 140개 조합에 걸쳐 효과 152건이 한 번도 발동하지 않았습니다.
              </p>
            </article>
            <article>
              <small>재검증</small>
              <h3>조건을 바꿔 다시 확인</h3>
              <p>
                적이 여럿이면 고립된 대상에게만 작동하는 효과를 확인하기 어렵습니다. 적을 따로 두거나 이동
                속도를 낮추는 등 발동 조건을 맞춰 다시 검사한 결과, 앞서 확인하지 못한 152건이 모두
                발동했습니다.
              </p>
            </article>
          </div>
        </section>
        <section>
          <h2>
            <small>03</small>사운드 디자인 계획
          </h2>
          <p>
            다음 포트폴리오 작업은 이 게임의 전투 장면으로 시작할 예정입니다. 연사총과 산탄총의 발사
            리듬을 다르게 만들고, 여러 적을 동시에 맞힐 때는 타격음의 반복을 줄여 보스의 공격 예고음이
            들리는지 확인하려 합니다.
          </p>
        </section>
      </main>
      <footer>
        <a href="#gear-survivor">
          <ArrowLeft size={18} />
          프로젝트 목록
        </a>
        <a href="#contact">
          연락하기 <ArrowUpRight size={18} />
        </a>
      </footer>
    </div>
  );
}
