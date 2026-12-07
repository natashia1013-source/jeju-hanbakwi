import 'package:flutter/material.dart';

import 'brand.dart';
import 'myth_text.dart';
import 'theme.dart';

enum AppLang {
  ko('ko', '한국어', 'KO'),
  en('en', 'English', 'EN'),
  ja('ja', '日本語', 'JA'),
  zh('zh', '中文', 'ZH'),
  es('es', 'Español', 'ES');

  const AppLang(this.code, this.label, this.shortLabel);
  final String code;
  final String label;
  final String shortLabel;
}

class LangController extends ChangeNotifier {
  AppLang _lang = AppLang.ko;

  AppLang get lang => _lang;
  AppStrings get t => AppStrings.of(_lang);

  void setLang(AppLang next) {
    if (_lang == next) return;
    _lang = next;
    notifyListeners();
  }
}

class AppStrings {
  const AppStrings._(this.lang);
  final AppLang lang;

  static AppStrings of(AppLang lang) => AppStrings._(lang);

  bool get _ko => lang == AppLang.ko;

  String get brandName => switch (lang) {
    AppLang.ko => Brand.name,
    AppLang.en => 'Jeju Island Folktales',
    AppLang.ja => '済州島の説話物語',
    AppLang.zh => '济州岛传说故事',
    AppLang.es => 'Leyendas de la isla de Jeju',
  };

  String get tagline => switch (lang) {
    AppLang.ko => Brand.tagline,
    AppLang.en => 'Your own guide to Jeju',
    AppLang.ja => 'あなただけの済州旅ガイド',
    AppLang.zh => '专属你的济州旅行向导',
    AppLang.es => 'Tu guía personal de Jeju',
  };

  String get greeting => switch (lang) {
    AppLang.ko => Brand.greeting,
    AppLang.en => 'Where shall we go around Jeju?',
    AppLang.ja => '済州のどこを巡りましょうか？',
    AppLang.zh => '想去济州哪里转一圈？',
    AppLang.es => '¿Por dónde recorremos Jeju?',
  };

  String get description => switch (lang) {
    AppLang.ko => Brand.description,
    AppLang.en => 'Find places in Jeju that match your taste.',
    AppLang.ja => '好みに合った済州の観光地を探せます。',
    AppLang.zh => '寻找符合你喜好的济州景点。',
    AppLang.es => 'Encuentra lugares de Jeju a tu gusto.',
  };

  String get searchHint => switch (lang) {
    AppLang.ko => Brand.searchHint,
    AppLang.en => 'Search places or myth keywords',
    AppLang.ja => '観光地や説話キーワードで検索',
    AppLang.zh => '搜索景点或传说关键词',
    AppLang.es => 'Busca lugares o leyendas',
  };

  String get regionsTitle => switch (lang) {
    AppLang.ko => Brand.regionsTitle,
    AppLang.en => 'Browse by region',
    AppLang.ja => '地域で探す',
    AppLang.zh => '按地区查找',
    AppLang.es => 'Buscar por zona',
  };

  String get recommendedTitle => switch (lang) {
    AppLang.ko => Brand.recommendedTitle,
    AppLang.en => 'Good places to go now',
    AppLang.ja => '今行きたい場所',
    AppLang.zh => '现在适合去的地方',
    AppLang.es => 'Lugares para visitar ahora',
  };

  String get mythBannerEyebrow => switch (lang) {
    AppLang.ko => Brand.mythBannerEyebrow,
    AppLang.en => 'Myth Trips',
    AppLang.ja => '神話の旅',
    AppLang.zh => '神话之旅',
    AppLang.es => 'Viaje mítico',
  };

  List<String> get tabLabels => switch (lang) {
    AppLang.ko => const ['홈', '탐색', '신화', 'AI 플래너', '기업 주제', '내 여행'],
    AppLang.en => const ['Home', 'Explore', 'Myths', 'AI Plan', 'Topics', 'My Page'],
    AppLang.ja => const ['ホーム', '探す', '神話', 'AIプラン', '企業', 'マイ'],
    AppLang.zh => const ['首页', '探索', '神话', 'AI规划', '主题', '我的'],
    AppLang.es => const ['Inicio', 'Explorar', 'Mitos', 'Plan IA', 'Temas', 'Mi pág.'],
  };

  String get exploreTitle => switch (lang) {
    AppLang.ko => MythText.exploreTitle,
    AppLang.en => 'Explore',
    AppLang.ja => '探す',
    AppLang.zh => '探索',
    AppLang.es => 'Explorar',
  };

  String get exploreBody => switch (lang) {
    AppLang.ko => MythText.exploreBody,
    AppLang.en => 'Pick a region to see the Jeju myths and places found there.',
    AppLang.ja => '地域を選ぶと、そこに伝わる済州の説話と観光地を紹介します。',
    AppLang.zh => '选择地区，看看那里流传的济州传说和景点。',
    AppLang.es => 'Elige una zona para ver las leyendas y lugares de Jeju.',
  };

  String get exploreSearchHint => switch (lang) {
    AppLang.ko => MythText.exploreSearchHint,
    AppLang.en => 'Search by place or myth keyword',
    AppLang.ja => '観光地名や説話キーワードで検索',
    AppLang.zh => '搜索景点名或传说关键词',
    AppLang.es => 'Busca por lugar o leyenda',
  };

  String storyCount(int n) => switch (lang) {
    AppLang.ko => MythText.storyCount(n),
    AppLang.en => '$n stories',
    AppLang.ja => '物語$n件',
    AppLang.zh => '共$n个故事',
    AppLang.es => '$n historias',
  };

  String regionLabel(String region) {
    if (_ko) return region;
    const map = <AppLang, Map<String, String>>{
      AppLang.en: {'제주시': 'Jeju City', '동부': 'East', '서부': 'West', '서귀포': 'Seogwipo', '한라산': 'Hallasan', '섬 전체': 'Whole island'},
      AppLang.ja: {'제주시': '済州市', '동부': '東部', '서부': '西部', '서귀포': '西帰浦', '한라산': '漢拏山', '섬 전체': '島全体'},
      AppLang.zh: {'제주시': '济州市', '동부': '东部', '서부': '西部', '서귀포': '西归浦', '한라산': '汉拿山', '섬 전체': '全岛'},
      AppLang.es: {'제주시': 'Ciudad de Jeju', '동부': 'Este', '서부': 'Oeste', '서귀포': 'Seogwipo', '한라산': 'Hallasan', '섬 전체': 'Toda la isla'},
    };
    return map[lang]?[region] ?? region;
  }

  String themeLabel(String theme) {
    if (_ko) return theme;
    const map = <AppLang, Map<String, String>>{
      AppLang.en: {
        '창세·거인': 'Creation & Giants',
        '신당·본풀이': 'Shrines & Bonpuri',
        '바다·바람': 'Sea & Wind',
        '산·오름·폭포': 'Hallasan, Oreum & Falls',
        '마을·인물 전설': 'Village & Folk Legends',
      },
      AppLang.ja: {
        '창세·거인': '創世・巨人',
        '신당·본풀이': '神堂・ポンプリ',
        '바다·바람': '海・風',
        '산·오름·폭포': '山・オルム・滝',
        '마을·인물 전설': '村・人物伝説',
      },
      AppLang.zh: {
        '창세·거인': '创世·巨人',
        '신당·본풀이': '神堂·本解',
        '바다·바람': '大海·海风',
        '산·오름·폭포': '山·火山丘·瀑布',
        '마을·인물 전설': '村落·人物传说',
      },
      AppLang.es: {
        '창세·거인': 'Creación y gigantes',
        '신당·본풀이': 'Santuarios y bonpuri',
        '바다·바람': 'Mar y viento',
        '산·오름·폭포': 'Montañas y cascadas',
        '마을·인물 전설': 'Leyendas de pueblos',
      },
    };
    return map[lang]?[theme] ?? theme;
  }

  String get saveLabel => switch (lang) {
    AppLang.ko => '찜',
    AppLang.en => 'Save',
    AppLang.ja => '保存',
    AppLang.zh => '收藏',
    AppLang.es => 'Guardar',
  };

  String get savedLabel => switch (lang) {
    AppLang.ko => '찜함',
    AppLang.en => 'Saved',
    AppLang.ja => '保存済',
    AppLang.zh => '已收藏',
    AppLang.es => 'Guardado',
  };

  String get removeLabel => switch (lang) {
    AppLang.ko => '찜 해제',
    AppLang.en => 'Remove',
    AppLang.ja => '解除',
    AppLang.zh => '取消收藏',
    AppLang.es => 'Quitar',
  };

  String get storyReadMore => switch (lang) {
    AppLang.ko => MythText.storyReadMore,
    AppLang.en => 'Read story',
    AppLang.ja => '物語を読む',
    AppLang.zh => '阅读故事',
    AppLang.es => 'Leer historia',
  };

  String get storyOpen => switch (lang) {
    AppLang.ko => MythText.storyOpen,
    AppLang.en => 'Expand story',
    AppLang.ja => '物語を開く',
    AppLang.zh => '展开故事',
    AppLang.es => 'Abrir historia',
  };

  String get heroTitleJoined => switch (lang) {
    AppLang.ko => MythText.heroLines.join(' '),
    AppLang.en => 'An island of 18,000 gods — walk Jeju through its myths',
    AppLang.ja => '一万八千の神が住む島、神話をたどって歩く済州',
    AppLang.zh => '一万八千神灵居住的岛屿，循着神话漫步济州',
    AppLang.es => 'Una isla de 18.000 dioses: recorre Jeju siguiendo sus mitos',
  };

  String get heroBody => switch (lang) {
    AppLang.ko => MythText.heroBody,
    AppLang.en => 'From the giant goddess who shaped the island to the sea goddess who brings the wind.\nChoose a trip to the places where the stories began.',
    AppLang.ja => '島をつくった巨人の女神から、風を連れてくる海の女神まで。\n物語が始まった場所を訪ねる旅を選んでみてください。',
    AppLang.zh => '从塑造岛屿的巨人女神，到带来海风的大海女神。\n选择一段前往故事起源之地的旅程吧。',
    AppLang.es => 'Desde la diosa gigante que formó la isla hasta la diosa del mar que trae el viento.\nElige un viaje donde nacieron las historias.',
  };

  String get heroCta => switch (lang) {
    AppLang.ko => MythText.heroCta,
    AppLang.en => 'See myth trips',
    AppLang.ja => '神話の旅を見る',
    AppLang.zh => '查看神话之旅',
    AppLang.es => 'Ver viajes míticos',
  };

  String get mythCourseHint => switch (lang) {
    AppLang.ko => '옆으로 밀어 설화 코스를 고르면 아래 핸드폰 일정표에 이야기가 펼쳐져요',
    AppLang.en => 'Swipe horizontally to pick a myth story and preview its itinerary below',
    AppLang.ja => '横にスワイプして説話コースを選ぶと下のスマホ日程に広がります',
    AppLang.zh => '横向滑动挑选神话故事，下方手机行程会实时展开',
    AppLang.es => 'Desliza horizontalmente para elegir una ruta mítica y verla abajo',
  };

  String get mythCourseArc => switch (lang) {
    AppLang.ko => '서막 → 전개 → 절정 → 여운',
    AppLang.en => 'Prologue → Rising → Climax → Epilogue',
    AppLang.ja => '序幕 → 展開 → 絶頂 → 余韻',
    AppLang.zh => '序幕 → 展开 → 高潮 → 余韵',
    AppLang.es => 'Prólogo → Desarrollo → Clímax → Epílogo',
  };

  String get mythCourseGuideCta => switch (lang) {
    AppLang.ko => '이 신화 코스로 AI 가이드 질문하기',
    AppLang.en => 'Ask AI Guide about this myth route',
    AppLang.ja => 'この神話コースをAIガイドに相談',
    AppLang.zh => '用此神话路线咨询AI向导',
    AppLang.es => 'Consultar esta ruta con Guía IA',
  };

  String get myPageTitle => switch (lang) {
    AppLang.ko => '내 여행',
    AppLang.en => 'My Page',
    AppLang.ja => 'マイページ',
    AppLang.zh => '我的页面',
    AppLang.es => 'Mi página',
  };

  String get loginNeedTitle => switch (lang) {
    AppLang.ko => '로그인이 필요해요',
    AppLang.en => 'Sign in to continue',
    AppLang.ja => 'ログインのご案内',
    AppLang.zh => '请先登录',
    AppLang.es => 'Inicia sesión',
  };

  String get loginNeedBody => switch (lang) {
    AppLang.ko => '구글 계정으로 로그인하면 찜한 설화를 바탕으로 AI 가이드에서 맞춤 여행 코스를 바로 추천받을 수 있어요.',
    AppLang.en => 'Sign in with Google to get personalized AI Guide itineraries from your bookmarked folktales.',
    AppLang.ja => 'Googleでログインすると、保存した説話をもとにAIガイドで旅コースを提案してもらえます。',
    AppLang.zh => '使用 Google 登录后，可根据收藏的传说在 AI 向导中获取专属旅行路线推荐。',
    AppLang.es => 'Inicia sesión con Google para crear rutas en Guía IA con tus leyendas guardadas.',
  };

  String get googleLogin => switch (lang) {
    AppLang.ko => Brand.chatLogin,
    AppLang.en => 'Sign in with Google',
    AppLang.ja => 'Googleでログイン',
    AppLang.zh => '使用 Google 登录',
    AppLang.es => 'Iniciar sesión con Google',
  };

  String get logout => switch (lang) {
    AppLang.ko => '로그아웃',
    AppLang.en => 'Sign out',
    AppLang.ja => 'ログアウト',
    AppLang.zh => '退出登录',
    AppLang.es => 'Cerrar sesión',
  };

  String get tabSavedMyths => switch (lang) {
    AppLang.ko => '찜한 설화',
    AppLang.en => 'Saved Tales',
    AppLang.ja => '保存した説話',
    AppLang.zh => '收藏传说',
    AppLang.es => 'Guardadas',
  };

  String get tabFavSpots => switch (lang) {
    AppLang.ko => '찜한 곳',
    AppLang.en => 'Spots',
    AppLang.ja => 'お気に入り',
    AppLang.zh => '收藏景点',
    AppLang.es => 'Lugares',
  };

  String get tabSavedTrips => switch (lang) {
    AppLang.ko => '저장한 일정',
    AppLang.en => 'Trips',
    AppLang.ja => '保存日程',
    AppLang.zh => '保存行程',
    AppLang.es => 'Viajes',
  };

  String myBookmarksTitle(int n) => switch (lang) {
    AppLang.ko => '내가 찜한 설화 ($n)',
    AppLang.en => 'My Bookmarked Tales ($n)',
    AppLang.ja => '保存した説話 ($n)',
    AppLang.zh => '我收藏的传说 ($n)',
    AppLang.es => 'Mis leyendas ($n)',
  };

  String get byRegion => switch (lang) {
    AppLang.ko => '위치별 분류',
    AppLang.en => 'By Region',
    AppLang.ja => '地域別',
    AppLang.zh => '按地区',
    AppLang.es => 'Por zona',
  };

  String get byTheme => switch (lang) {
    AppLang.ko => '설화 내용별',
    AppLang.en => 'By Theme',
    AppLang.ja => 'テーマ別',
    AppLang.zh => '按主题',
    AppLang.es => 'Por tema',
  };

  String get allLabel => switch (lang) {
    AppLang.ko => '전체',
    AppLang.en => 'All',
    AppLang.ja => 'すべて',
    AppLang.zh => '全部',
    AppLang.es => 'Todo',
  };

  String get recommendFromBookmarks => switch (lang) {
    AppLang.ko => '찜한 설화로 AI 가이드 코스 추천받기',
    AppLang.en => 'Recommend AI Guide route from saved tales',
    AppLang.ja => '保存した説話でAIガイドにコース相談',
    AppLang.zh => '用收藏传说向AI向导获取路线推荐',
    AppLang.es => 'Pedir ruta IA con leyendas guardadas',
  };

  String groupAiCta(String label) => switch (lang) {
    AppLang.ko => '「$label」 AI 코스 추천',
    AppLang.en => 'AI Route · $label',
    AppLang.ja => '「$label」 AI相談',
    AppLang.zh => '「$label」 AI推荐',
    AppLang.es => 'Ruta IA · $label',
  };

  String get emptyBookmarks => switch (lang) {
    AppLang.ko => '아직 찜해 둔 설화가 없어요.\n탐색이나 신화 화면에서 설화 카드의 찜 버튼을 눌러 모아 보세요.',
    AppLang.en => 'No bookmarked folktales yet.\nTap Save on any story card in Explore or Myths.',
    AppLang.ja => 'まだ保存した説話がありません。\n探す・神話画面で「保存」ボタンを押して集めましょう。',
    AppLang.zh => '还没有收藏的传说。\n在探索或神话页面点击卡片的「收藏」即可整理在这里。',
    AppLang.es => 'Aún no hay leyendas guardadas.\nPulsa Guardar en cualquier tarjeta de Explorar o Mitos.',
  };

  String get chatName => switch (lang) {
    AppLang.ko => Brand.chatName,
    AppLang.en => 'Jeju Myth AI Guide',
    AppLang.ja => '済州神話AIガイド',
    AppLang.zh => '济州神话AI向导',
    AppLang.es => 'Guía IA de Jeju',
  };

  String get chatDescription => switch (lang) {
    AppLang.ko => Brand.chatDescription,
    AppLang.en => 'Start from Jeju folktales to discover spots, study packages, and custom itineraries.',
    AppLang.ja => '済州の説話から観光地・学習パッケージ・オリジナル日程まで提案します。',
    AppLang.zh => '从济州传说出发，为你推荐景点、学习行程与专属路线。',
    AppLang.es => 'Descubre lugares, paquetes y rutas a partir de las leyendas de Jeju.',
  };

  String get chatSend => switch (lang) {
    AppLang.ko => Brand.chatSend,
    AppLang.en => 'Send',
    AppLang.ja => '送信',
    AppLang.zh => '发送',
    AppLang.es => 'Enviar',
  };

  String get chatQuestion => switch (lang) {
    AppLang.ko => Brand.chatQuestion,
    AppLang.en => 'Travel question',
    AppLang.ja => '旅の質問',
    AppLang.zh => '旅行提问',
    AppLang.es => 'Pregunta',
  };

  String get bmFillPrompt => switch (lang) {
    AppLang.ko => '찜한 설화로 질문 채우기',
    AppLang.en => 'Fill prompt from saved tales',
    AppLang.ja => '保存した説話で質問を入力',
    AppLang.zh => '用收藏传说填入提问',
    AppLang.es => 'Usar leyendas guardadas',
  };
}

/// 화면 상단·메뉴 어디서든 언어를 바꿀 수 있는 작은 알약 선택기.
class LangMenuButton extends StatelessWidget {
  const LangMenuButton({super.key, required this.controller, this.light = false});
  final LangController controller;
  final bool light;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final fg = light ? AppColors.star : AppColors.ink;
        return PopupMenuButton<AppLang>(
          tooltip: 'Language',
          initialValue: controller.lang,
          onSelected: controller.setLang,
          itemBuilder: (_) => [
            for (final item in AppLang.values)
              PopupMenuItem<AppLang>(
                value: item,
                child: Row(
                  children: [
                    Text(item.label, style: TextStyle(fontWeight: item == controller.lang ? FontWeight.w700 : FontWeight.w400)),
                    if (item == controller.lang) ...[
                      const Spacer(),
                      const Icon(Icons.check, size: 16, color: AppColors.secondary),
                    ],
                  ],
                ),
              ),
          ],
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: light ? Colors.white.withValues(alpha: 0.14) : AppColors.surface.withValues(alpha: 0.9),
              borderRadius: BorderRadius.circular(AppRadius.pill),
              border: Border.all(color: light ? AppColors.star.withValues(alpha: 0.3) : AppColors.line),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.language, size: 15, color: fg),
                const SizedBox(width: 4),
                Text(controller.lang.shortLabel, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: fg)),
              ],
            ),
          ),
        );
      },
    );
  }
}
