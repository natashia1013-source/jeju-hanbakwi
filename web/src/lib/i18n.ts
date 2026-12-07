// 화면 문구를 언어별로 모았습니다. 머리말에서 언어를 고르면 이 표에서 문구를 꺼내 씁니다.
// 한국어 문구는 brand.ts 를 그대로 가져와서, 서비스 이름·문구를 고칠 곳이 한 군데로 남게 했습니다.
// 관광지 이름·소개, 신화 이야기처럼 서버에서 오는 내용은 아직 한국어만 있습니다(번역하려면 서버부터 바꿔야 함).
import { BRAND } from "./brand";
import { MYTH_PAGE, type MythPageCopy } from "./i18n-myth";
import { UI_COPY, type UiCopy } from "./i18n-ui";
import { MYTH_COPY } from "./myth-packages";

export const LANGS = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文" },
  { code: "es", label: "Español" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];

export const DEFAULT_LANG: Lang = "ko";

export type Messages = {
  brandName: string;
  description: string;
  greeting: string;
  nav: { explore: string; myth: string; smash: string; mypage: string };
  language: string;
  searchPlaceholder: string;
  searchLabel: string;
  searchButton: string;
  themesTitle: string;
  recommendedTitle: string;
  exploreTitle: string;
  totalCount: (n: number) => string;
  noResultTitle: string;
  noResultHint: string;
  notFoundTitle: string;
  notFoundHint: string;
  indoor: string;
  outdoor: string;
  loading: string;
  retry: string;
  tagline: string;
  exploreBody: string;
  regionsTitle: string;
  storyCount: (n: number) => string;
  /** 지역 값(한국어, 주소에 쓰임)의 보이는 이름. 한국어는 비워 두면 원래 이름 */
  regions: Record<string, string>;
  myth: { eyebrow: string; title: string; body: string; cta: string };
  footer: { menu: string; notice: string };
  /** 사진을 받기 전 빈 사진 자리의 이름표 앞말 */
  photoSlot: string;
  /** 신화 여행 화면(/myth) 문구 — lib/i18n-myth.ts */
  mythPage: MythPageCopy;
  /** 공통 헤더·푸터, 코스 빌더, 탐색, 마이페이지, AI 가이드 문구 — lib/i18n-ui.ts */
  ui: UiCopy;
  /** 테마 값(한국어, 주소에 쓰임)은 그대로 두고 보이는 이름만 바꿉니다. */
  themes: Record<string, string>;
};

const ko: Messages = {
  brandName: BRAND.name,
  description: BRAND.description,
  greeting: BRAND.greeting,
  nav: { explore: "홈", myth: "신화 여행", smash: "탐색", mypage: "마이페이지" },
  language: "언어",
  searchPlaceholder: "관광지 이름이나 설화 관련 키워드를 검색해 보세요",
  searchLabel: "관광지 검색",
  searchButton: "검색",
  themesTitle: "테마로 찾기",
  recommendedTitle: "지금 가기 좋은 곳",
  exploreTitle: "홈",
  totalCount: (n) => `총 ${n}곳`,
  noResultTitle: "조건에 맞는 장소가 없어요",
  noResultHint: "검색어나 지역을 바꿔 보세요.",
  notFoundTitle: "이 장소를 찾을 수 없어요",
  notFoundHint: "주소가 틀렸거나 사라진 장소일 수 있어요.",
  indoor: "실내",
  outdoor: "실외",
  loading: "불러오는 중이에요...",
  retry: "다시 시도",
  tagline: BRAND.tagline,
  exploreBody: "권역을 고르면 그곳에 깃든 제주의 설화와 장소를 보여 드려요.",
  regionsTitle: "지역으로 찾기",
  storyCount: (n) => `이야기 ${n}개`,
  regions: {},
  myth: { eyebrow: "신화 여행", title: MYTH_COPY.heroLines.join(" "), body: MYTH_COPY.heroBody, cta: MYTH_COPY.heroCta },
  footer: { menu: "둘러보기", notice: MYTH_COPY.notice },
  photoSlot: "사진 자리",
  mythPage: MYTH_PAGE.ko,
  ui: UI_COPY.ko,
  themes: {},
};

const en: Messages = {
  brandName: "Jeju Island Folktales",
  description: "Find places in Jeju that match your taste.",
  greeting: "Where shall we go around Jeju?",
  nav: { explore: "Home", myth: "Myth Trips", smash: "Explore", mypage: "My Page" },
  language: "Language",
  searchPlaceholder: "Search by place name or myth keyword",
  searchLabel: "Search places",
  searchButton: "Search",
  themesTitle: "Browse by theme",
  recommendedTitle: "Good places to go now",
  exploreTitle: "Home",
  totalCount: (n) => `${n} places`,
  noResultTitle: "No places match your search",
  noResultHint: "Try a different keyword or region.",
  notFoundTitle: "We couldn't find this place",
  notFoundHint: "The address may be wrong, or the place may no longer exist.",
  indoor: "Indoor",
  outdoor: "Outdoor",
  loading: "Loading...",
  retry: "Try again",
  tagline: "Your own guide to Jeju",
  exploreBody: "Pick a region to see the Jeju myths and places found there.",
  regionsTitle: "Browse by region",
  storyCount: (n) => `${n} stories`,
  regions: { 제주시: "Jeju City", 동부: "East", 서부: "West", 서귀포: "Seogwipo", 한라산: "Hallasan", "섬 전체": "Whole island" },
  myth: {
    eyebrow: "Myth Trips",
    title: "An island of 18,000 gods — walk Jeju through its myths",
    body: "From the giant goddess who shaped the island to the sea goddess who brings the wind.\nChoose a trip to the places where the stories began.",
    cta: "See myth trips",
  },
  footer: { menu: "Browse", notice: "This is a sample site for a class. Products, prices and itineraries are not actually for sale." },
  photoSlot: "Photo placeholder",
  mythPage: MYTH_PAGE.en,
  ui: UI_COPY.en,
  themes: {
    바다: "Sea", 오름: "Oreum", 숲: "Forest", 폭포: "Waterfall", 박물관: "Museum", 체험: "Activities",
    카페: "Cafe", 시장: "Market", 역사: "History", 아이와: "With kids", 사진: "Photo spots", 드라이브: "Drive",
  },
};

const ja: Messages = {
  brandName: "済州島の説話物語",
  description: "好みに合った済州の観光地を探せます。",
  greeting: "済州のどこを巡りましょうか？",
  nav: { explore: "ホーム", myth: "神話の旅", smash: "探す", mypage: "マイページ" },
  language: "言語",
  searchPlaceholder: "観光地名や説話のキーワードで検索",
  searchLabel: "観光地を検索",
  searchButton: "検索",
  themesTitle: "テーマで探す",
  recommendedTitle: "今行きたい場所",
  exploreTitle: "ホーム",
  totalCount: (n) => `全${n}件`,
  noResultTitle: "条件に合う場所がありません",
  noResultHint: "キーワードや地域を変えてみてください。",
  notFoundTitle: "この場所が見つかりません",
  notFoundHint: "アドレスが間違っているか、場所が削除された可能性があります。",
  indoor: "屋内",
  outdoor: "屋外",
  loading: "読み込み中...",
  retry: "再試行",
  tagline: "あなただけの済州旅ガイド",
  exploreBody: "地域を選ぶと、そこに伝わる済州の説話と観光地を紹介します。",
  regionsTitle: "地域で探す",
  storyCount: (n) => `物語${n}件`,
  regions: { 제주시: "済州市", 동부: "東部", 서부: "西部", 서귀포: "西帰浦", 한라산: "漢拏山", "섬 전체": "島全体" },
  myth: {
    eyebrow: "神話の旅",
    title: "一万八千の神が住む島、神話をたどって歩く済州",
    body: "島をつくった巨人の女神から、風を連れてくる海の女神まで。\n物語が始まった場所を訪ねる旅を選んでみてください。",
    cta: "神話の旅を見る",
  },
  footer: { menu: "メニュー", notice: "このサイトは授業用のサンプルです。商品・価格・日程は実際には販売していません。" },
  photoSlot: "写真予定地",
  mythPage: MYTH_PAGE.ja,
  ui: UI_COPY.ja,
  themes: {
    바다: "海", 오름: "オルム", 숲: "森", 폭포: "滝", 박물관: "博物館", 체험: "体験",
    카페: "カフェ", 시장: "市場", 역사: "歴史", 아이와: "子どもと", 사진: "写真映え", 드라이브: "ドライブ",
  },
};

const zh: Messages = {
  brandName: "济州岛传说故事",
  description: "寻找符合你喜好的济州景点。",
  greeting: "想去济州哪里转一圈？",
  nav: { explore: "首页", myth: "神话之旅", smash: "探索", mypage: "我的" },
  language: "语言",
  searchPlaceholder: "搜索景点名称或传说关键词",
  searchLabel: "搜索景点",
  searchButton: "搜索",
  themesTitle: "按主题查找",
  recommendedTitle: "现在适合去的地方",
  exploreTitle: "首页",
  totalCount: (n) => `共${n}处`,
  noResultTitle: "没有符合条件的地方",
  noResultHint: "请换个关键词或地区试试。",
  notFoundTitle: "找不到这个地方",
  notFoundHint: "地址可能有误，或该地点已不存在。",
  indoor: "室内",
  outdoor: "室外",
  loading: "加载中...",
  retry: "重试",
  tagline: "专属你的济州旅行向导",
  exploreBody: "选择地区，看看那里流传的济州传说和景点。",
  regionsTitle: "按地区查找",
  storyCount: (n) => `共${n}个故事`,
  regions: { 제주시: "济州市", 동부: "东部", 서부: "西部", 서귀포: "西归浦", 한라산: "汉拿山", "섬 전체": "全岛" },
  myth: {
    eyebrow: "神话之旅",
    title: "一万八千神灵居住的岛屿，循着神话漫步济州",
    body: "从塑造岛屿的巨人女神，到带来海风的大海女神。\n选择一段前往故事起源之地的旅程吧。",
    cta: "查看神话之旅",
  },
  footer: { menu: "浏览", notice: "本网站为课程示例。商品、价格和行程并未实际销售。" },
  photoSlot: "照片位置",
  mythPage: MYTH_PAGE.zh,
  ui: UI_COPY.zh,
  themes: {
    바다: "大海", 오름: "火山丘", 숲: "森林", 폭포: "瀑布", 박물관: "博物馆", 체험: "体验",
    카페: "咖啡馆", 시장: "市场", 역사: "历史", 아이와: "亲子", 사진: "拍照", 드라이브: "自驾",
  },
};

const es: Messages = {
  brandName: "Leyendas de la isla de Jeju",
  description: "Encuentra lugares de Jeju a tu gusto.",
  greeting: "¿Por dónde recorremos Jeju?",
  nav: { explore: "Inicio", myth: "Viaje mítico", smash: "Explorar", mypage: "Mi página" },
  language: "Idioma",
  searchPlaceholder: "Busca por lugar o palabra clave de leyendas",
  searchLabel: "Buscar lugares",
  searchButton: "Buscar",
  themesTitle: "Buscar por tema",
  recommendedTitle: "Lugares para visitar ahora",
  exploreTitle: "Inicio",
  totalCount: (n) => `${n} lugares`,
  noResultTitle: "No hay lugares que coincidan",
  noResultHint: "Prueba con otra palabra clave o zona.",
  notFoundTitle: "No encontramos este lugar",
  notFoundHint: "La dirección puede ser incorrecta o el lugar ya no existe.",
  indoor: "Interior",
  outdoor: "Exterior",
  loading: "Cargando...",
  retry: "Reintentar",
  tagline: "Tu guía personal de Jeju",
  exploreBody: "Elige una zona para ver las leyendas y los lugares de Jeju que guarda.",
  regionsTitle: "Buscar por zona",
  storyCount: (n) => `${n} historias`,
  regions: { 제주시: "Ciudad de Jeju", 동부: "Este", 서부: "Oeste", 서귀포: "Seogwipo", 한라산: "Hallasan", "섬 전체": "Toda la isla" },
  myth: {
    eyebrow: "Viaje mítico",
    title: "Una isla de 18.000 dioses: recorre Jeju siguiendo sus mitos",
    body: "Desde la diosa gigante que formó la isla hasta la diosa del mar que trae el viento.\nElige un viaje a los lugares donde nacieron las historias.",
    cta: "Ver viajes míticos",
  },
  footer: { menu: "Explorar", notice: "Este sitio es un ejemplo para una clase. Los productos, precios e itinerarios no están a la venta." },
  photoSlot: "Espacio para foto",
  mythPage: MYTH_PAGE.es,
  ui: UI_COPY.es,
  themes: {
    바다: "Mar", 오름: "Oreum", 숲: "Bosque", 폭포: "Cascada", 박물관: "Museo", 체험: "Actividades",
    카페: "Cafetería", 시장: "Mercado", 역사: "Historia", 아이와: "Con niños", 사진: "Fotos", 드라이브: "Ruta en coche",
  },
};

const MESSAGES: Record<Lang, Messages> = { ko, en, ja, zh, es };

/** 저장된 글자가 지원하는 언어면 그 언어, 아니면(없음·오타·옛 값) 한국어 */
export function parseLang(value: string | null | undefined): Lang {
  return LANGS.some((l) => l.code === value) ? (value as Lang) : DEFAULT_LANG;
}

export function getMessages(lang: Lang): Messages {
  return MESSAGES[lang];
}

/** 테마의 보이는 이름. 번역이 없으면 원래 한국어 이름을 그대로 씁니다. */
/** 지역의 보이는 이름. 번역이 없으면 원래 한국어 이름을 그대로 씁니다. */
export function regionLabel(lang: Lang, region: string): string {
  return MESSAGES[lang].regions[region] ?? region;
}

export function themeLabel(lang: Lang, theme: string): string {
  return MESSAGES[lang].themes[theme] ?? theme;
}
