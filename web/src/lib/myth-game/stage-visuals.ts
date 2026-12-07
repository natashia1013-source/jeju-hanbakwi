export type StrikeVisual =
  | "ladders"        // 수산진성: 성벽에 기대선 왜구 그림자 사다리 쓰러뜨리기
  | "lantern-climb"  // 성산일출봉: 그림자 덩굴 걷어 등경돌 등잔 불빛 높이기
  | "quiet-wait"     // 말머리: 수면 위 백마 머리·빈 박자 지켜보기
  | "door-guard"     // 군산: 폭우 속 번개 문살 7개 지키기 → 새벽 산 출현
  | "tide-layers"    // 월정리: 수면 위 3년 · 물속 3년 단면 파도막
  | "lake-rings"     // 물장오리: 바깥→안쪽 동심원 구름 바닥 깨며 깊어지는 호수
  | "sea-caves"      // 범섬: 파도 박자에 맞춰 절벽 해식동굴 2개 열기
  | "smoke-blocks"   // 항파두리: 토성 위 재 연막 블록 무너뜨려 발자국 샘 열기
  | "furrow-stones"  // 하가리: 해 질 녘 밭 돌무더기 연쇄 파쇄 → 이랑 & 못
  | "fog-towers"     // 수원리: 기도 박자로 외눈 안개 탑 뚫고 배 귀환
  | "chain-cave"     // 산방굴사: 굴 앞 탐욕 사슬 끊기 → 고요한 눈물 물방울
  | "storm-walls"    // 외돌개: 수평선 풍랑 벽 걷기 → 할망바위와 곁 바위
  | "prison-bricks"  // 조로궤당: 갇힌 방 벽돌 연쇄 탈출 → 침묵 귀향선
  | "fox-lanterns"   // 여우물: 밤길 홀림 등불 깨며 질주 → 비 그친 산길
  | "canyon-rift"    // 아흔아홉골: 열리려는 100번째 골 틈 차단
  | "snow-markers";  // 산천단: 위→아래 눈보라 얼음 표지 깨며 곰솔 제단 안내

export type SeparateVisual =
  | "pearl-reflect"  // 천지연: 수면 반사 비켜 교룡↑ / 발밑 여의주↓ 분리
  | "spring-soil"    // 강초관물: 비둘기 날아간 자리 흙 그림자만 걷어 샘 열기
  | "seabed-sand"    // 섶섬: 해저 모래 구릉 쓸어 구슬 찾기 → 안개 서림
  | "slice-thread"   // 성읍리: 영주산·무선돌 사이 그리움의 실 베어 끊기
  | "cliff-knots"    // 수월봉: 절벽 덩굴 매듭 풀기 → 암전 → 녹고물
  | "smoke-drift"    // 새당: 두 집 사이 연기 실 바람으로 흩기 → 멀어지는 길
  | "split-realm"    // 송당·덕천·와흘: 겹친 밭고랑/표찰/두 색 그림자 좌우 분리
  | "fold-ridge"     // 와산리: 높은 능선 두 번 접어 마을 가까이 당기기
  | "pillar-letters" // 연북정: 정자 기둥 사이 편지 조각 접어 북쪽 바다 열기
  | "dual-lanterns"  // 절부암: 물안개 장막 걷어 절벽·바다 두 등불 만나기
  | "waterfall-east" // 정방폭포: 물안개만 걷어 바다 폭포 & 동쪽으로 떠나는 배
  | "three-tiers"    // 천제연폭포: 위→아래 숲 덩굴 걷어 3단 폭포 차례로 개방
  | "brush-clouds"   // 문필봉: 먹빛 번개 구름 흩어 붓바위→보목 빛길
  | "white-deer";    // 백록담: 흰 사슴 향하는 그림자 화살 흩기

export type AimVisual =
  | "earth-veil"     // 삼성혈: 땅속 3빛 수렴 → 위로 막 들어 올려 숲으로 상승
  | "lunar-dial"     // 두럭산: 달력 원판 보름달 회전 → 바닷속 산등성이 출현
  | "depth-reel"     // 화북 포구: 낚싯줄 위로 감아 물속 빛 부표 수면 정렬
  | "flood-gauge"    // 조천석: 차오르는 물 높이 가상 수위 눈금 맞추기 → 물길 갈림
  | "arrow-arc"      // 삼사석·상귀리·서귀본향당: 바람 탄 화살·돌팔매 포물선 낙하 조준
  | "giant-earth"    // 돌문화공원: 거인의 흙 한 줌 내려놓기 → 사람 시점 오름 솟음
  | "cloud-cushion"  // 고근산: 구름 방석 굼부리 안착 → 둥근 분화구 & 범섬 시야
  | "immovable-rock" // 유반석: 밀어오는 힘 버텨 꿈쩍 않는 바위
  | "tilting-rock";  // 무반석: 힘겨루기로 바위 기울기 → 청비둘기 비상

export type ConnectVisual =
  | "pond-pairs"     // 혼인지: 바닷가 파도 → 연못 둥근 파문 3쌍 빛길
  | "harbor-wind"    // 귀덕 복덕개: 음력 2월 초하루 바람길을 포구 입구 안으로 꺾어 잇기
  | "seven-rain"     // 용연: 마른 수면 이레(7줄) 물빛 잇기 → 빗줄기 수직 전환
  | "warm-seat"      // 광평당: 밥 가지러 갔다 빈자리로 되돌아오는 따뜻한 발자취
  | "water-transfer" // 가릿뱅디: 흰 개 발자취 따라 평대 물↓ · 김녕 샘↑ 반비례 이동
  | "marado-buoys";  // 토산리·마라도: 밤바다 등불 부표 차례로 이어 먼바다 신호/뱃길

export type SteerVisual =
  | "sea-chest"      // 김녕리 궤: 바뀌는 해류 따라 그림자 상자 뱃머리 조타
  | "udo-fragments"  // 우도: 파도 타고 바람빛 조각을 우도·성산·한수리 해안 인도
  | "silk-knot"      // 신천리: 배 덮치는 돌풍 매듭 풀어 색천만 해안으로 날리기
  | "coral-corridor" // 용궁올레: 뒤돌아보지 않고 앞 산호 빗장 돌파 + 강아지 빛
  | "seed-scatter"   // 가시리: 바람 방향 바꿔 씨앗 별 뿌려 밭이랑 무늬 변화
  | "thread-gaps"    // 당산봉 삼반석: 흔들리는 실을 세 돌 사이 틈으로 통과
  | "counter-wave"   // 차귀도: 도끼 충격파를 맞파도로 막아 막내 바위 수호
  | "three-notches"  // 용머리해안: 세 번의 칼빛에 맞파도 → 붉은 층리 3마디 드러남
  | "flying-peak";   // 산방산: 날아가는 한라산 봉우리 궤적을 바람으로 사계리에 안착

export type StageVisualStyle =
  | StrikeVisual
  | SeparateVisual
  | AimVisual
  | ConnectVisual
  | SteerVisual
  | "archive-pheasant";

/** 63곳 각 설화의 고유 시각·조작 스타일 매핑 */
export const STAGE_VISUAL_MAP: Record<string, StageVisualStyle> = {
  // 대표 3곳은 전용 커스텀 무대
  yongduam: "storm-walls",
  yeongsil: "split-realm",
  "biyangdo-hallim": "lunar-dial",

  // Strike 계열 (16곳)
  "place:수산리 수산진성": "ladders",
  "place:성산일출봉": "lantern-climb",
  "place:말머리(용담동)": "quiet-wait",
  "place:군산(안덕 창천)": "door-guard",
  "place:월정리 본향당": "tide-layers",
  "place:물장오리": "lake-rings",
  "place:범섬": "sea-caves",
  "place:항파두리 장수물(애월 고성리)": "smoke-blocks",
  "place:하가리 쇠 죽은 못(애월)": "furrow-stones",
  "place:수원리(한림)": "fog-towers",
  "place:산방굴사": "chain-cave",
  "place:외돌개": "storm-walls",
  "place:보목리 조로궤당": "prison-bricks",
  "place:여우물(서귀포~법환)": "fox-lanterns",
  "place:한라산 아흔아홉골": "canyon-rift",
  "place:산천단(아라동)": "snow-markers",

  // Separate 계열 (16곳)
  cheonjiyeon: "pearl-reflect",
  "place:신촌리 강초관물(조천)": "spring-soil",
  "place:섶섬": "seabed-sand",
  "place:성읍리": "slice-thread",
  "place:고산리 수월봉": "cliff-knots",
  "place:새당": "smoke-drift",
  "place:송당리": "split-realm",
  "place:덕천리 본향당": "split-realm",
  "place:와흘리 본향당(조천)": "split-realm",
  "place:와산리 불돗당(조천)": "fold-ridge",
  "place:조천 연북정": "pillar-letters",
  "place:용수리 절부암": "dual-lanterns",
  "place:정방폭포": "waterfall-east",
  "place:천제연폭포": "three-tiers",
  "place:문필봉": "brush-clouds",
  "place:한라산 백록담": "white-deer",

  // Aim-Call 계열 (11곳)
  samseonghyeol: "earth-veil",
  "place:두럭산(김녕 앞바다)": "lunar-dial",
  "place:화북 포구": "depth-reel",
  "place:조천석(산지천 입구)": "flood-gauge",
  "place:삼사석": "arrow-arc",
  "place:상귀리 황다리궤당(애월)": "arrow-arc",
  "place:서귀본향당": "arrow-arc",
  "place:제주돌문화공원": "giant-earth",
  "place:고근산": "cloud-cushion",
  "place:유반석": "immovable-rock",
  "place:무반석": "tilting-rock",

  // Connect 계열 (7곳)
  honinji: "pond-pairs",
  bokdeokgae: "harbor-wind",
  "place:용연(용담동)": "seven-rain",
  "place:노형동 광평당": "warm-seat",
  "place:가릿뱅디(구좌)": "water-transfer",
  "place:토산리": "marado-buoys",
  "place:마라도": "marado-buoys",

  // Steer 계열 (9곳)
  "place:김녕리 궤": "sea-chest",
  "place:우도": "udo-fragments",
  "place:신천리": "silk-knot",
  "place:용궁올레(신천·신풍)": "coral-corridor",
  "place:가시리 구석물당(표선)": "seed-scatter",
  "place:당산봉 삼반석(고산)": "thread-gaps",
  "place:차귀도": "counter-wave",
  "place:용머리해안": "three-notches",
  "place:산방산": "flying-peak",

  // Archive (1곳)
  "place:강정 꿩 날아간 당": "archive-pheasant",
};

export function getStageVisual(placeId: string): StageVisualStyle {
  return STAGE_VISUAL_MAP[placeId] ?? "storm-walls";
}
