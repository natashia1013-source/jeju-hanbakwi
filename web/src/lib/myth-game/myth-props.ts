import { clamp, easeOutCubic, lerp } from "./vfx";

export type MythPropKind =
  | "none"
  | "three-holes"
  | "stone-chest-pair"
  | "dragon-pearl"
  | "harbor-wind-gate"
  | "bow-arrows"
  | "stone-house-buoy"
  | "arch-bridge"
  | "water-horse"
  | "canyon-bridge"
  | "warm-rice-bowl"
  | "flying-pigeon"
  | "split-furrow"
  | "giant-hand"
  | "pavilion-roof"
  | "twin-tablets"
  | "twin-altars"
  | "shrine-tree"
  | "iron-chest-ship"
  | "underwater-peak"
  | "white-dog"
  | "colored-silk"
  | "oil-lamp-peak"
  | "puppy-guide"
  | "fortress-wall"
  | "lover-silhouettes"
  | "seven-children-boat"
  | "seed-bowl"
  | "footprint-spring"
  | "jade-beads"
  | "ox-sunset"
  | "prayer-boat"
  | "cliff-herb"
  | "three-stones"
  | "lone-general-rock"
  | "cliff-sea-lanterns"
  | "boundary-stones"
  | "flying-mountain"
  | "cave-teardrop"
  | "layered-dragon-cliff"
  | "pine-sea-stack"
  | "east-boat"
  | "fairy-feathers"
  | "serpent-mist"
  | "brush-rock"
  | "elder-boat"
  | "giant-recline"
  | "two-sea-caves"
  | "fox-rider"
  | "flying-pheasant"
  | "two-roofs"
  | "study-door-peak"
  | "scholar-rock"
  | "blue-pigeon-rock"
  | "mulsaek-ribbon"
  | "white-deer-lake"
  | "deep-crater-giant"
  | "ninety-nine-ridges"
  | "pine-forest-altar";

export type MythKeywordSpec = {
  /** 설화 원문에서 추출한 핵심 [인물/존재, 사물, 장소/상징] 키워드 3종 */
  keywords: readonly [string, string, string];
  prop: MythPropKind;
  /** 캔버스 안에 은은히 띄울 핵심 사물·장소 라벨 */
  propLabel: string;
};

/** 63곳 설화별 핵심 키워드(인물·사물·장소) 및 캔버스 사물 렌더러 매핑 */
export const MYTH_KEYWORD_MAP: Record<string, MythKeywordSpec> = {
  yongduam: { keywords: ["백마·장수", "세 울음", "용담 해안"], prop: "none", propLabel: "용두암" },
  yeongsil: { keywords: ["한 어머니·막내", "발자국", "영실기암·차귀도"], prop: "none", propLabel: "영실기암" },
  "biyangdo-hallim": { keywords: ["임신한 여인", "손가락질·외침", "협재·비양봉"], prop: "none", propLabel: "비양도" },
  samseonghyeol: { keywords: ["고·양·부 삼신인", "활·서열", "모흥혈 세 구멍"], prop: "three-holes", propLabel: "모흥혈 세 구멍" },
  honinji: { keywords: ["삼신인·세 처녀", "석함·오곡", "온평·흰죽 못"], prop: "stone-chest-pair", propLabel: "석함과 혼인지" },
  cheonjiyeon: { keywords: ["순천·교룡", "여의주", "천지연 소"], prop: "dragon-pearl", propLabel: "교룡과 여의주" },
  bokdeokgae: { keywords: ["영등할망", "음력 2월 초하루", "귀덕 복덕개 포구"], prop: "harbor-wind-gate", propLabel: "음력 2월 초하루 포구" },
  "place:삼사석": { keywords: ["삼신인", "화살 세 발", "화북 현무암 두 돌"], prop: "bow-arrows", propLabel: "삼사석 두 돌과 화살" },
  "place:화북 포구": { keywords: ["윤 동지", "낚싯줄·종이옷", "화북 작은 돌집"], prop: "stone-house-buoy", propLabel: "화북 포구와 돌집" },
  "place:조천석(산지천 입구)": { keywords: ["백성", "조천석 수위", "산지천 광제교"], prop: "arch-bridge", propLabel: "광제교와 산지천" },
  "place:말머리(용담동)": { keywords: ["백마·정서방", "수면 울림", "용담 앞바다"], prop: "water-horse", propLabel: "수면 위 백마" },
  "place:용연(용담동)": { keywords: ["고씨 심방", "이레 기우제·단비", "용연 구름다리"], prop: "canyon-bridge", propLabel: "용연 협곡과 구름다리" },
  "place:노형동 광평당": { keywords: ["현치적·여인", "밥 한 그릇", "팽나무 빈자리"], prop: "warm-rice-bowl", propLabel: "빈자리에 올린 밥" },
  "place:신촌리 강초관물(조천)": { keywords: ["강 초관·지관", "흰 비둘기", "샘이 된 묏자리"], prop: "flying-pigeon", propLabel: "날아오른 비둘기와 샘" },
  "place:송당리": { keywords: ["백주할망·소천국", "쟁기·밭고랑", "송당 당오름"], prop: "split-furrow", propLabel: "나뉜 밭고랑과 당오름" },
  "place:제주돌문화공원": { keywords: ["설문대할망", "흙 한 줌·물허벅", "제주 오름 능선"], prop: "giant-hand", propLabel: "설문대할망의 손" },
  "place:조천 연북정": { keywords: ["목사 성윤문", "북향 기둥", "조천포구 정자"], prop: "pavilion-roof", propLabel: "연북정 처마와 북쪽 바다" },
  "place:덕천리 본향당": { keywords: ["마을신 문국성", "두 이름 표찰", "하덕천 산신당"], prop: "twin-tablets", propLabel: "마을신·인물 표찰 구분" },
  "place:와흘리 본향당(조천)": { keywords: ["하로산또·서정승 따님", "나뉜 두 제단", "와흘 팽나무 돌담"], prop: "twin-altars", propLabel: "나뉜 두 제단" },
  "place:와산리 불돗당(조천)": { keywords: ["옥황 막내딸·여인", "기도·능선", "고장남밧 팽나무"], prop: "shrine-tree", propLabel: "당오름과 고장남밧 팽나무" },
  "place:김녕리 궤": { keywords: ["여섯째 궤눼깃도", "무쇠상자", "김녕 해안 궤"], prop: "iron-chest-ship", propLabel: "바다 건넌 무쇠상자" },
  "place:두럭산(김녕 앞바다)": { keywords: ["김녕 어민", "음력 3월 보름달", "바닷속 두럭산"], prop: "underwater-peak", propLabel: "보름달 아래 두럭산" },
  "place:가릿뱅디(구좌)": { keywords: ["장서방·흰 개", "물방울 발자취", "평대·김녕 입산봉"], prop: "white-dog", propLabel: "달리는 흰 개" },
  "place:월정리 본향당": { keywords: ["황정승 딸·김첨지", "무쇠상자·물때 6년", "월정·북촌 복덕개"], prop: "iron-chest-ship", propLabel: "물 위·물속 6년 상자" },
  "place:우도": { keywords: ["영등대왕·어부", "바람빛 조각", "소섬(우도)·성산·한수리"], prop: "harbor-wind-gate", propLabel: "우도·성산·한수리 해안" },
  "place:신천리": { keywords: ["현씨일월·오라비", "무복 오색 색천", "신천리 신남밭"], prop: "colored-silk", propLabel: "신천리로 날아든 색천" },
  "place:성산일출봉": { keywords: ["설문대할망", "등잔·등경돌", "아흔아홉 봉우리"], prop: "oil-lamp-peak", propLabel: "등경돌과 등잔" },
  "place:용궁올레(신천·신풍)": { keywords: ["송씨 해녀·강아지", "빗창·산호 문", "용궁올레·칼선리"], prop: "puppy-guide", propLabel: "길잡이 강아지와 용궁문" },
  "place:수산리 수산진성": { keywords: ["진안할망", "수산진성 돌담", "성산 수산리"], prop: "fortress-wall", propLabel: "수산진성 돌담" },
  "place:성읍리": { keywords: ["효자 총각·물 긷는 처녀", "물동이·실", "영주산·무선돌"], prop: "lover-silhouettes", propLabel: "영주산과 무선돌" },
  "place:토산리": { keywords: ["작은부인·일곱 아이", "귀환 뱃길 부표", "토산·마라도"], prop: "seven-children-boat", propLabel: "일곱 아이의 귀환선" },
  "place:가시리 구석물당(표선)": { keywords: ["가시리 심방", "쌀 씨점·씨앗 별", "중산간 들판"], prop: "seed-bowl", propLabel: "쌀 씨점 소반" },
  "place:항파두리 장수물(애월 고성리)": { keywords: ["김통정 장군", "발자국 홈·샘", "항파두리 토성"], prop: "footprint-spring", propLabel: "장군 발자국 샘" },
  "place:상귀리 황다리궤당(애월)": { keywords: ["송씨할망·강씨하르방", "청구슬·백구슬·화살", "황다리궤 돌담"], prop: "jade-beads", propLabel: "청구슬·백구슬과 돌담" },
  "place:하가리 쇠 죽은 못(애월)": { keywords: ["과부·일꾼·소", "쟁기·밥 광주리", "하가리 소죽은못"], prop: "ox-sunset", propLabel: "노을 아래 소와 쟁기" },
  "place:수원리(한림)": { keywords: ["한수리 어부·영등대왕", "고깃배·기도", "한림 앞바다"], prop: "prayer-boat", propLabel: "귀환하는 고깃배" },
  "place:고산리 수월봉": { keywords: ["수월·녹고 남매", "오갈피 약초·눈물", "엉알 절벽 녹고물"], prop: "cliff-herb", propLabel: "절벽 오갈피와 녹고물" },
  "place:당산봉 삼반석(고산)": { keywords: ["고산 마을", "세 돌(시돌)·실", "당산봉 정상"], prop: "three-stones", propLabel: "삼반석 세 돌" },
  "place:차귀도": { keywords: ["막내 오백장군", "도끼 자국·맞파도", "차귀도 장군바위"], prop: "lone-general-rock", propLabel: "서쪽 바다 막내 장군바위" },
  "place:용수리 절부암": { keywords: ["강사철·아내 고씨", "두 등불·나무", "용수리 절부암"], prop: "cliff-sea-lanterns", propLabel: "절벽과 바다의 두 등불" },
  "place:서귀본향당": { keywords: ["고산국·바람운", "뿡개·화살", "학담·문섬 경계"], prop: "boundary-stones", propLabel: "학담 경계와 문섬" },
  "place:산방산": { keywords: ["옥황상제·사냥꾼", "뽑힌 봉우리", "사계리 산방산·백록담"], prop: "flying-mountain", propLabel: "날아온 산방산 봉우리" },
  "place:산방굴사": { keywords: ["산방덕·고승", "눈물 약수", "산방산 중턱 굴"], prop: "cave-teardrop", propLabel: "산방덕의 눈물 약수" },
  "place:용머리해안": { keywords: ["고종달", "세 번 끊긴 층리", "사계 용머리해안"], prop: "layered-dragon-cliff", propLabel: "세 마디 용머리 층리" },
  "place:외돌개": { keywords: ["노부부 할망·하르방", "소나무 바위", "서귀포 외돌개·범섬"], prop: "pine-sea-stack", propLabel: "소나무 얹은 외돌개" },
  "place:정방폭포": { keywords: ["서불 일행", "동남동녀 배·폭포", "정방폭포 해안"], prop: "east-boat", propLabel: "동쪽으로 떠나는 배" },
  "place:천제연폭포": { keywords: ["옥황상제 선녀", "달빛 깃털", "중문 3단 폭포"], prop: "fairy-feathers", propLabel: "선녀의 달빛 깃털" },
  "place:섶섬": { keywords: ["용이 못 된 큰 뱀", "숨겨진 구슬·비안개", "섶섬·지귀섬"], prop: "serpent-mist", propLabel: "구슬 찾는 뱀과 안개" },
  "place:문필봉": { keywords: ["보목 마을 교사들", "붓 모양 바위", "섶섬 문필봉"], prop: "brush-rock", propLabel: "붓 바위 문필봉" },
  "place:보목리 조로궤당": { keywords: ["일곱 형제·백발노인", "귀향 배·침묵", "제지기오름 아래"], prop: "elder-boat", propLabel: "일곱 형제와 백발노인 배" },
  "place:고근산": { keywords: ["설문대할망", "한라산 베개·굼부리", "서호 고근산"], prop: "giant-recline", propLabel: "할망이 기댄 고근산" },
  "place:범섬": { keywords: ["설문대할망", "발가락 자국", "범섬 두 해식동굴"], prop: "two-sea-caves", propLabel: "범섬 해식동굴 둘" },
  "place:여우물(서귀포~법환)": { keywords: ["관리·여우·집 개", "도포 고름·말", "호근동 여우물"], prop: "fox-rider", propLabel: "말 탄 관리와 밤길" },
  "place:강정 꿩 날아간 당": { keywords: ["채록 미확인", "꿩 비행 자취", "강정·새당 구분"], prop: "flying-pheasant", propLabel: "날아가는 꿩 자취" },
  "place:새당": { keywords: ["새당할망", "연기 실·멀어진 길", "강정 본향당·새당"], prop: "two-roofs", propLabel: "본향당과 새당 지붕" },
  "place:군산(안덕 창천)": { keywords: ["강 선생·용왕 아들", "서당 문살·이레", "창천 군산"], prop: "study-door-peak", propLabel: "서당 너머 솟은 군산" },
  "place:유반석": { keywords: ["동동네 글선비", "끄떡 않는 유반석", "화순 동동네"], prop: "scholar-rock", propLabel: "굳건한 동동네 유반석" },
  "place:무반석": { keywords: ["섯동네 장사", "청비둘기 비상", "화순 섯동네"], prop: "blue-pigeon-rock", propLabel: "청비둘기 날아오른 무반석" },
  "place:마라도": { keywords: ["애기업개 할망", "물색 저고리·치마", "마라도 할망당"], prop: "mulsaek-ribbon", propLabel: "물색 옷과 마라도 등불" },
  "place:한라산 백록담": { keywords: ["신선·교래리 포수", "흰 사슴(백록)", "한라산 정상 백록담"], prop: "white-deer-lake", propLabel: "백록담의 흰 사슴" },
  "place:물장오리": { keywords: ["설문대할망", "명주 아홉 동", "봉개 산정호수"], prop: "deep-crater-giant", propLabel: "깊은 호수 물장오리" },
  "place:한라산 아흔아홉골": { keywords: ["한라산", "아흔아홉 골짜기", "해안동 능선"], prop: "ninety-nine-ridges", propLabel: "아흔아홉 골 능선" },
  "place:산천단(아라동)": { keywords: ["목사 이약동·제물꾼", "등불·산신제", "소산봉 곰솔 숲"], prop: "pine-forest-altar", propLabel: "곰솔 숲 산천단" },
};

export function getMythKeywordSpec(placeId: string): MythKeywordSpec {
  return (
    MYTH_KEYWORD_MAP[placeId] ?? {
      keywords: ["제주 설화", "별빛", "밤바다"],
      prop: "none",
      propLabel: "",
    }
  );
}

/**
 * 설화 키워드(사물·인물·장소)를 수묵담채 실루엣으로 캔버스에 직접 그려
 * 플레이어가 어떤 이야기 속 사물을 다루는지 직관적으로 느끼게 합니다.
 */
export function drawMythKeywordProp(
  ctx: CanvasRenderingContext2D,
  placeId: string,
  w: number,
  h: number,
  time: number,
  progress: number,
) {
  const spec = MYTH_KEYWORD_MAP[placeId];
  if (!spec || spec.prop === "none") return;

  const ep = easeOutCubic(clamp(progress, 0, 1));
  ctx.save();

  switch (spec.prop) {
    case "three-holes": {
      // 삼성혈: 지표 세 구멍 + 솟아오르는 세 신인 실루엣
      for (const idx of [-1, 0, 1]) {
        const hx = w * (0.5 + idx * 0.14);
        const hy = h * 0.78;
        ctx.fillStyle = "#040814";
        ctx.strokeStyle = "#c5b59b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(hx, hy, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 솟아오르는 신인 실루엣
        const figY = lerp(hy + 12, hy - 58, ep);
        ctx.globalAlpha = 0.25 + ep * 0.72;
        ctx.fillStyle = "#e7eeff";
        ctx.beginPath();
        ctx.arc(hx, figY - 18, 6, 0, Math.PI * 2);
        ctx.moveTo(hx - 9, figY + 14);
        ctx.quadraticCurveTo(hx, figY - 12, hx + 9, figY + 14);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "stone-chest-pair": {
      // 혼인지: 바닷가 석함(좌) & 못가에 모이는 여섯 인물 실루엣(우)
      ctx.fillStyle = "#1c2f4b";
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 1.8;
      ctx.fillRect(w * 0.12, h * 0.56, 36, 22);
      ctx.strokeRect(w * 0.12, h * 0.56, 36, 22);

      ctx.globalAlpha = 0.2 + ep * 0.78;
      ctx.fillStyle = "#f6e7c1";
      for (let i = 0; i < 6; i += 1) {
        const px = w * (0.74 + i * 0.032);
        const py = h * 0.58;
        ctx.beginPath();
        ctx.arc(px, py - 14, 3.8, 0, Math.PI * 2);
        ctx.fillRect(px - 3, py - 9, 6, 13);
        ctx.fill();
      }
      break;
    }
    case "water-horse": {
      // 말머리: 수면 위로 고개를 내밀었다 잠기는 백마 실루엣
      const submerge = lerp(0, 32, ep);
      const mx = w * 0.5;
      const my = h * 0.56 + submerge;
      ctx.globalAlpha = Math.max(0.15, 0.88 - ep * 0.55);
      ctx.fillStyle = "#e7eeff";
      ctx.beginPath();
      ctx.moveTo(mx - 22, my + 24);
      ctx.quadraticCurveTo(mx - 14, my - 20, mx + 4, my - 34);
      ctx.lineTo(mx + 22, my - 22);
      ctx.lineTo(mx + 14, my - 10);
      ctx.quadraticCurveTo(mx + 4, my - 4, mx + 12, my + 24);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "flying-pigeon":
    case "blue-pigeon-rock": {
      // 강초관물(흰 비둘기) / 무반석(청비둘기) 비상
      const bx = lerp(w * 0.48, w * 0.82, ep);
      const by = lerp(h * 0.58, h * 0.2, ep);
      const flap = Math.sin(time * 9) * 6;
      ctx.strokeStyle = spec.prop === "blue-pigeon-rock" ? "#95dbd7" : "#f2f6ff";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx - 18, by - flap);
      ctx.quadraticCurveTo(bx - 6, by - 10, bx, by);
      ctx.quadraticCurveTo(bx + 6, by - 10, bx + 18, by - flap);
      ctx.stroke();
      break;
    }
    case "white-dog": {
      // 가릿뱅디: 평대 → 김녕 입산봉으로 달리는 흰 개 실루엣
      const dx = lerp(w * 0.2, w * 0.8, ep);
      const dy = h * 0.52 + Math.sin(time * 8) * 3;
      ctx.fillStyle = "#f2f6ff";
      ctx.beginPath();
      ctx.ellipse(dx, dy, 16, 7.5, 0, 0, Math.PI * 2);
      ctx.arc(dx + 14, dy - 7, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f2f6ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx - 14, dy - 2);
      ctx.lineTo(dx - 23, dy - 9);
      ctx.stroke();
      break;
    }
    case "warm-rice-bowl": {
      // 광평당: 빈자리에 올린 밥 한 그릇과 피어오르는 김
      const bx = w * 0.24;
      const by = h * 0.62;
      ctx.fillStyle = "#ece3d2";
      ctx.beginPath();
      ctx.arc(bx, by, 16, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(bx, by - 1, 14, 7, 0, Math.PI, 0);
      ctx.fill();
      // 따뜻한 김
      ctx.strokeStyle = `rgba(246, 231, 193, ${0.3 + ep * 0.6})`;
      ctx.lineWidth = 1.6;
      for (const dx of [-5, 5]) {
        ctx.beginPath();
        ctx.moveTo(bx + dx, by - 12);
        ctx.quadraticCurveTo(bx + dx + Math.sin(time * 3 + dx) * 5, by - 26, bx + dx, by - 38);
        ctx.stroke();
      }
      break;
    }
    case "arch-bridge": {
      // 조천석: 산지천 광제교 아치 다리와 복원석 윤곽
      ctx.fillStyle = "#0e1a30";
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h * 0.62);
      ctx.lineTo(w * 0.88, h * 0.62);
      ctx.lineTo(w * 0.88, h * 0.72);
      ctx.arc(w * 0.5, h * 0.74, w * 0.16, 0, Math.PI, true);
      ctx.lineTo(w * 0.12, h * 0.72);
      ctx.closePath();
      ctx.fill();
      // 조천석 복원석(좌)
      ctx.fillStyle = "#1f324d";
      ctx.fillRect(w * 0.28, h * 0.48, 22, 34);
      ctx.strokeStyle = "rgba(231, 238, 255, 0.5)";
      ctx.strokeRect(w * 0.28, h * 0.48, 22, 34);
      break;
    }
    case "canyon-bridge": {
      // 용연: 협곡을 가로지르는 구름다리 아치
      ctx.strokeStyle = "rgba(197, 181, 155, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.34);
      ctx.quadraticCurveTo(w * 0.5, h * 0.44, w * 0.86, h * 0.34);
      ctx.stroke();
      break;
    }
    case "giant-hand": {
      // 돌문화공원: 하늘에서 흙을 내려놓는 거인의 부드러운 손 실루엣
      const hy = lerp(h * 0.22, h * 0.42, ep);
      ctx.strokeStyle = `rgba(236, 227, 210, ${0.42 + (1 - ep) * 0.35})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(w * 0.5, hy, 34, Math.PI * 0.1, Math.PI * 0.9);
      ctx.moveTo(w * 0.5 - 32, hy + 8);
      ctx.lineTo(w * 0.5 - 48, hy - 34);
      ctx.moveTo(w * 0.5 + 32, hy + 8);
      ctx.lineTo(w * 0.5 + 48, hy - 34);
      ctx.stroke();
      break;
    }
    case "pavilion-roof": {
      // 연북정: 상단 한옥 팔작지붕 처마 실루엣
      ctx.fillStyle = "#081020";
      ctx.beginPath();
      ctx.moveTo(w * 0.06, h * 0.18);
      ctx.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.94, h * 0.18);
      ctx.lineTo(w * 0.88, h * 0.22);
      ctx.lineTo(w * 0.12, h * 0.22);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "pine-sea-stack": {
      // 외돌개: 꼭대기에 작은 소나무가 선 20m 할망바위 + 곁의 할아버지 바위
      const ox = w * 0.48;
      const oy = h * 0.7;
      ctx.fillStyle = "#0e1a2e";
      ctx.beginPath();
      ctx.moveTo(ox - 24, oy);
      ctx.lineTo(ox - 16, oy - 135);
      ctx.lineTo(ox + 14, oy - 140);
      ctx.lineTo(ox + 22, oy);
      ctx.closePath();
      ctx.fill();
      // 꼭대기 소나무 실루엣
      ctx.fillStyle = "#193a3d";
      ctx.beginPath();
      ctx.arc(ox, oy - 146, 15, 0, Math.PI * 2);
      ctx.arc(ox + 12, oy - 142, 10, 0, Math.PI * 2);
      ctx.fill();
      // 곁에 떠 있는 듯한 할아버지 바위
      ctx.fillStyle = "#101e34";
      ctx.beginPath();
      ctx.ellipse(ox + 78, oy - 6, 26, 10, 0, Math.PI, 0);
      ctx.fill();
      break;
    }
    case "prayer-boat":
    case "seven-children-boat":
    case "elder-boat": {
      // 수원리·토산리·조로궤당: 밤바다를 건너는 목선 실루엣 + 따뜻한 뱃머리 등불
      const bx = lerp(w * 0.2, w * 0.78, ep);
      const by = h * 0.62 + Math.sin(time * 2.5) * 3;
      ctx.fillStyle = "#182b47";
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 28, by);
      ctx.lineTo(bx + 30, by);
      ctx.lineTo(bx + 18, by + 13);
      ctx.lineTo(bx - 18, by + 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 돛과 등불
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - 32);
      ctx.lineTo(bx + 20, by - 10);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath();
      ctx.arc(bx + 26, by - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "footprint-spring": {
      // 항파두리 장수물: 암반의 발자국 홈과 솟아오르는 샘물 줄기
      const fx = w * 0.5;
      const fy = h * 0.74;
      ctx.fillStyle = "#081426";
      ctx.strokeStyle = "#95dbd7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ep > 0.4) {
        ctx.strokeStyle = "#c7e5f4";
        ctx.lineWidth = 2.4;
        for (const dx of [-10, 0, 10]) {
          ctx.beginPath();
          ctx.moveTo(fx + dx, fy);
          ctx.quadraticCurveTo(fx + dx * 1.6, fy - 42 * ep, fx + dx * 2.4, fy - 16 * ep);
          ctx.stroke();
        }
      }
      break;
    }
    case "ox-sunset": {
      // 하가리 쇠 죽은 못: 서쪽으로 기우는 붉은 노을 해 + 소 실루엣
      const sunY = lerp(h * 0.24, h * 0.56, ep);
      const sunGrad = ctx.createRadialGradient(w * 0.22, sunY, 6, w * 0.22, sunY, 54);
      sunGrad.addColorStop(0, "rgba(245, 166, 112, 0.85)");
      sunGrad.addColorStop(1, "rgba(245, 166, 112, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(w * 0.22, sunY, 54, 0, Math.PI * 2);
      ctx.fill();

      // 소 실루엣(못가 우측)
      const ox = w * 0.78;
      const oy = h * 0.68;
      ctx.fillStyle = "#0b1528";
      ctx.beginPath();
      ctx.ellipse(ox, oy, 22, 12, 0, 0, Math.PI * 2);
      ctx.arc(ox - 18, oy - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "puppy-guide": {
      // 용궁올레: 출구 쪽에서 해녀를 이끄는 빛나는 강아지 실루엣
      const px = w * 0.5;
      const py = lerp(h * 0.66, h * 0.52, ep);
      ctx.fillStyle = "#f6e7c1";
      ctx.beginPath();
      ctx.ellipse(px, py, 10, 6, 0, 0, Math.PI * 2);
      ctx.arc(px + 8, py - 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "mulsaek-ribbon": {
      // 마라도: 할망당에 거는 물색(푸른빛·고운 천) 옷 리본 상징
      const cols = ["#95dbd7", "#f6e7c1", "#c7e5f4"];
      cols.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.globalAlpha = 0.35 + ep * 0.55;
        ctx.lineWidth = 3;
        const rx = w * (0.14 + i * 0.025);
        ctx.beginPath();
        ctx.moveTo(rx, h * 0.38);
        ctx.quadraticCurveTo(rx + Math.sin(time * 3 + i) * 14, h * 0.49, rx + 8, h * 0.58);
        ctx.stroke();
      });
      break;
    }
    case "fox-rider": {
      // 여우물: 밤길을 달리는 말 탄 관리 실루엣
      const rx = lerp(w * 0.14, w * 0.8, ep);
      const ry = h * 0.68 + Math.sin(time * 10) * 3;
      ctx.fillStyle = "#0d1a30";
      ctx.beginPath();
      ctx.ellipse(rx, ry, 20, 9, 0, 0, Math.PI * 2);
      ctx.arc(rx + 2, ry - 18, 5, 0, Math.PI * 2);
      ctx.fillRect(rx - 3, ry - 14, 7, 10);
      ctx.fill();
      break;
    }
    case "fairy-feathers": {
      // 천제연: 하늘로 천천히 오르는 선녀의 달빛 깃털
      for (let i = 0; i < 5; i += 1) {
        const fx = w * (0.3 + i * 0.1) + Math.sin(time * 2 + i) * 12;
        const fy = lerp(h * 0.65, h * 0.2, (ep * 0.7 + ((time * 0.18 + i * 0.2) % 1) * 0.3));
        ctx.strokeStyle = "rgba(231, 238, 255, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 9, 3, -0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "brush-rock": {
      // 문필봉: 바다 위 붓 모양 암봉 실루엣
      ctx.fillStyle = "#0e1d36";
      ctx.beginPath();
      ctx.moveTo(w * 0.26, h * 0.68);
      ctx.lineTo(w * 0.3, h * 0.42);
      ctx.lineTo(w * 0.32, h * 0.28);
      ctx.lineTo(w * 0.35, h * 0.42);
      ctx.lineTo(w * 0.39, h * 0.68);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "cliff-herb": {
      // 수월봉: 절벽 틈에서 빛나는 오갈피 약초 잎
      const hx = w * 0.5;
      const hy = h * 0.58;
      ctx.strokeStyle = "#8fd4a4";
      ctx.lineWidth = 2.2;
      for (let a = -1.2; a <= 1.2; a += 0.6) {
        ctx.beginPath();
        ctx.moveTo(hx, hy + 10);
        ctx.lineTo(hx + Math.sin(a) * 18, hy - Math.cos(a) * 16);
        ctx.stroke();
      }
      break;
    }
    case "bow-arrows": {
      // 삼사석: 실물 현무암 두 돌(55cm 고증)
      for (const sx of [w * 0.7, w * 0.77]) {
        ctx.fillStyle = "#182842";
        ctx.strokeStyle = "#c5b59b";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sx, h * 0.68, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case "pine-forest-altar": {
      // 산천단: 하단 천연기념물 곰솔 숲과 제단 기단
      ctx.fillStyle = "#0a1c26";
      for (const px of [w * 0.68, w * 0.76, w * 0.84]) {
        ctx.beginPath();
        ctx.arc(px, h * 0.66, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = `rgba(246, 231, 193, ${0.25 + ep * 0.65})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.72, h * 0.72, 62, 14);
      break;
    }
    case "flying-pheasant": {
      // 강정 꿩 날아간 당: 날아가는 꿩 실루엣
      const px = lerp(w * 0.16, w * 0.82, ep);
      const py = h * 0.44 - Math.sin(ep * Math.PI) * 55;
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px - 16, py + 4);
      ctx.quadraticCurveTo(px - 4, py - 10, px, py);
      ctx.quadraticCurveTo(px + 6, py - 10, px + 16, py + 2);
      ctx.moveTo(px - 14, py + 3);
      ctx.lineTo(px - 32, py + 11);
      ctx.stroke();
      break;
    }
    default:
      break;
  }

  // 좌측 하단 은은한 수묵 사물·장소 표기 (배경 방해 없이 맥락 전달)
  if (spec.propLabel) {
    ctx.globalAlpha = 0.72;
    ctx.font = '700 11px "Gowun Batang", serif';
    ctx.textAlign = "left";
    ctx.fillStyle = "#c5b59b";
    ctx.fillText(`· ${spec.propLabel}`, 16, h - 18);
  }

  ctx.restore();
}
