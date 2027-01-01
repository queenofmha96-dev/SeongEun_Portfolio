// Add the author's explanations to description when they are ready.
export const OMG_VIDEOS = [
  {
    title: '클리어 사운드',
    src: '/omg/omg_clearsound_trim.mp4',
    sheetTitle: 'UI 사운드 작업표',
    sheetSrc: '/omg/omg-ui-sheet.png',
    description:
      '미션 완료, 점수 표시, 별 표시를 구분했습니다. 결과 화면에서 각 피드백이 어떤 순서로 들리는지 확인할 수 있습니다.',
  },
  {
    title: '중력총 사운드',
    src: '/omg/omg_gravitygun.mp4',
    sheetTitle: '중력총 사운드 작업표',
    sheetSrc: '/omg/omg-gravity-sheet.png',
    description:
      '중력장과 반중력장에 생성·유지·소멸 사운드를 각각 배치했습니다. 발사 후 이어지는 루프와 물체가 튕기는 소리를 들어보세요.',
  },
  {
    title: '리스폰 사운드',
    src: '/omg/omg_respawn.mp4',
    sheetTitle: '플레이어 사운드 작업표',
    sheetSrc: '/omg/omg-player-sheet.png',
    description:
      '사망과 리스폰을 별개의 이벤트로 구분했습니다. 캐릭터가 다시 등장하는 순간과 효과음의 타이밍을 비교할 수 있습니다.',
  },
];

export const OMG_BLUEPRINTS = [
  {
    title: 'BGM',
    src: '/omg/omg_bgm.png',
    description:
      '배경음악에 사용하는 메타사운드 그래프입니다. 입력에서 출력까지 이어지는 신호 경로를 확인할 수 있습니다.',
  },
  {
    title: '원샷',
    src: '/omg/omg_oneshot.png',
    description:
      '한 번만 재생하는 효과음의 메타사운드 구성입니다. 재생 트리거와 출력 연결을 확인할 수 있습니다.',
  },
  {
    title: '루프',
    src: '/omg/omg_roop.png',
    description:
      '지속되는 효과음을 위한 루프 구성입니다. 중력장이 유지되는 동안의 소리와 함께 살펴보세요.',
  },
];
