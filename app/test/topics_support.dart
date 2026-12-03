// 기업 주제 샘플 응답 (docs/api.md 의 모양). support.dart 의 FakeApi 와 테스트가 함께 씁니다.
// support.dart 가 이 파일을 내보내므로 테스트는 support.dart 만 가져오면 됩니다.

import 'support.dart';

List<Map<String, dynamic>> topicsJson() => [
  for (final (id, company, field) in [('coast', '트윈쉽스', '관광'), ('global', '함께공', '다문화'), ('local', '탐라아라길', '지역 특산')])
    {
      'id': id,
      'company': company,
      'field': field,
      'question': '$company 의 질문',
      'title': '$id 샘플 기능',
      'summary': '$id 요약',
      'brief': {
        'scope': '$id 범위',
        'target': '$id 대상',
        'format': '$id 형식',
        'story': '$id 제주 이야기',
        'rules': ['$id 규칙 하나', '$id 규칙 둘'],
        'present': ['$id 발표 하나'],
        'notice': '학습용 결과물입니다. 공식 안내가 아닙니다.',
      },
    },
];

Map<String, dynamic> coastJson() => {
  'sections': [
    {'id': 'north', 'label': '북쪽 해안', 'count': 2},
    {'id': 'east', 'label': '동쪽', 'count': 1},
    {'id': 'south', 'label': '남쪽', 'count': 0},
    {'id': 'west', 'label': '서쪽', 'count': 0},
  ],
  'kinds': ['포구 · 항', '해변', '해안 명소'],
  'items': [
    {...spotJson(id: 1, title: '함덕 해변'), 'kind': '해변', 'section': 'north'},
    {...spotJson(id: 2, title: '김녕 포구'), 'kind': '포구 · 항', 'section': 'north'},
    {...spotJson(id: 3, title: '성산 해안'), 'kind': '해안 명소', 'section': 'east'},
  ],
  'story': {
    'title': '해녀의 바다 낱말',
    'intro': '바다에서 쓰는 제주어입니다.',
    'words': [
      {'word': '바당', 'meaning': '바다'},
      {'word': '물질', 'meaning': '해녀의 바다 일'},
    ],
  },
  'manners': ['해녀 작업장은 보기만 합니다.'],
  'official': {
    'note': '운항 시간은 공식 안내를 보세요.',
    'links': [
      {'label': '비짓제주', 'what': '관광지 안내', 'url': 'https://www.visitjeju.net'},
    ],
  },
};

Map<String, dynamic> globalJson({String lang = 'en'}) => {
  'lang': lang,
  'langs': [
    {'code': 'en', 'label': 'English'},
    {'code': 'zh-TW', 'label': '繁體中文'},
    {'code': 'zh', 'label': '简体中文'},
    {'code': 'ja', 'label': '日本語'},
  ],
  'labels': {
    'why': 'Why Jeju',
    'quiz': 'Find your Jeju',
    'quiz_hint': 'Pick one answer each',
    'result': 'Your Jeju is',
    'retry': 'Start over',
    'picks': 'Places to start with',
    'tips': 'Good to know',
    'detail': 'See details',
    'more': 'See more',
    'korean_note': 'Names are shown in Korean on signs.',
    'menu': 'Read the menu',
    'menu_hint': 'Show this to the staff',
    'wrong': 'Apps say',
    'map': 'Open in Google Maps',
    'korean': 'Korean name',
    'seogwipo': 'Seogwipo',
    'links': 'Official sites',
    'learning': 'Student project.',
  },
  'hero': {'title': 'Hello Jeju', 'body': 'An island of sea and hills.'},
  'reasons': [
    {'title': 'Nature', 'body': 'Volcanic scenery.'},
  ],
  'tips': [
    {'title': 'Rent a car', 'body': 'Buses are slow.'},
  ],
  'themes': {'바다': 'Sea', '오름': 'Hills'},
  'picks': [
    {
      'theme': '바다',
      'name': 'Udo Island',
      'blurb': 'A small island.',
      'spot': spotJson(id: 1, title: '우도'),
      'korean': '우도',
      'seogwipo': false,
      'maps_url': 'https://www.google.com/maps/search/?api=1&query=33.5,126.95',
    },
    {
      'theme': '오름',
      'name': 'Saebyeol Oreum',
      'blurb': 'Sunset hill.',
      'spot': null,
      'korean': '새별오름',
      'seogwipo': true,
      'maps_url': null,
    },
  ],
  'menu': [
    {'korean': '몸국', 'roman': 'Momguk', 'wrong': 'Body Soup', 'name': 'Gulfweed and pork soup', 'what': 'A soup of seaweed.'},
    {'korean': '빙떡', 'roman': 'Bingtteok', 'wrong': null, 'name': 'Buckwheat roll', 'what': 'A plain roll.'},
  ],
  'links': [
    {'label': 'Visit Jeju (official tourism site)', 'url': 'https://www.visitjeju.net/en'},
  ],
  'quiz': [
    {
      'id': 'q1',
      'text': 'Pick a morning',
      'options': [
        {'theme': '바다', 'label': 'Beach walk'},
        {'theme': '오름', 'label': 'Hill hike'},
      ],
    },
    {
      'id': 'q2',
      'text': 'Pick a dinner',
      'options': [
        {'theme': '바다', 'label': 'Seafood'},
        {'theme': '오름', 'label': 'Black pork'},
      ],
    },
  ],
};

Map<String, dynamic> localJson({int month = 11}) => {
  'month': month,
  'notice': '수업용 샘플 자료입니다.',
  'company': {
    'name': '탐라아라길 양조장',
    'where': '제주시 구좌읍',
    'name_story': '아라는 바다를 뜻합니다.',
    'history': ['2020년에 문을 열었습니다.'],
    'lineup': [
      {'group': '꽃술 3종', 'items': ['동백꽃', '유채꽃', '메밀꽃']},
    ],
    'source': '과제 소개 영상',
    'confirm': '도수와 원료는 회사에 확인하세요.',
  },
  'flowers': [
    {'id': 'camellia', 'name': '동백', 'months': [12, 1, 2, 3], 'story': '겨울에 핍니다.', 'in_bloom': month == 12},
    {'id': 'canola', 'name': '유채', 'months': [3, 4], 'story': '봄에 핍니다.', 'in_bloom': month == 3},
    {'id': 'buckwheat', 'name': '메밀', 'months': [9, 10, 11], 'story': '가을에 핍니다.', 'in_bloom': month == 11},
  ],
  'drinks': [
    {
      'id': 'omegi',
      'name': '오메기술',
      'kind': '맑은 술(약주)',
      'strength': '13~16도',
      'story': '조로 빚습니다.',
      'taste': '은은한 단맛',
      'pairing': ['옥돔구이', '빙떡'],
    },
  ],
  'products': [
    {'id': 'bangeo', 'name': '방어', 'kind': '수산물', 'area': '모슬포', 'months': [11, 12], 'note': '겨울 방어', 'in_season': month == 11},
    {'id': 'gam', 'name': '한라봉', 'kind': '과일', 'area': '서귀포', 'months': [1, 2], 'note': '새콤달콤', 'in_season': false},
  ],
  'breweries': [
    {'id': 'saemju', 'name': '제주샘주', 'area': '제주시', 'town': '애월읍', 'lat': 33.433, 'lng': 126, 'drinks': ['오메기술'], 'note': '마을 양조장'},
  ],
};

/// 설화 카드 + 패키지 코스 (`GET /legends`). support.dart 의 FakeApi 가 씁니다.
/// L01·L02 는 위치가 있고, L03 은 위치가 없어(장소 아님) 지도에는 안 찍히지만 코스에는 듭니다.
Map<String, dynamic> legendGuideJson() => {
  'legends': [
    {
      'id': 'L01', 'region': '제주시', 'type': '신화', 'figures': ['고·양·부'],
      'title': '삼성혈', 'subtitle': '탐라 건국', 'badge': '건국 신화',
      'oneline': '세 신인이 솟아난 곳', 'body': '탐라를 세운 세 신인의 이야기.',
      'location': '제주시 이도동', 'addr': null,
      'view_points': ['세 구멍', '제단'], 'next': [{'place': '혼인지', 'why': '혼례 장소'}],
      'tags': ['건국', '신화'], 'source': '한국민족문화대백과', 'source_url': null,
      'photo_credit': null,
      'image': 'http://testserver/photos/legends/samseonghyeol.jpg', 'image_alt': '삼성혈 그림',
      'image_credit': 'Abasaa · 퍼블릭 도메인', 'image_license': '퍼블릭 도메인',
      'image_source_url': 'https://commons.wikimedia.org/wiki/File:Samseonghyeol_03.JPG',
      'coord_approx': false, 'lat': 33.5, 'lng': 126.53, 'spot': null,
    },
    {
      'id': 'L02', 'region': '서귀포시', 'type': '전설', 'figures': const [],
      'title': '혼인지', 'subtitle': '세 신인의 혼례', 'badge': '전설',
      'oneline': '세 공주와 혼인한 못', 'body': '세 신인이 벽랑국 공주와 혼인한 곳.',
      'location': '서귀포시 성산읍', 'addr': '서귀포시 성산읍 혼인지로 39-2',
      'view_points': const ['연못'], 'next': const [],
      'tags': const ['혼례'], 'source': '향토지', 'source_url': 'https://example.com',
      'photo_credit': null, 'coord_approx': true, 'lat': 33.43, 'lng': 126.9, 'spot': null,
    },
    {
      'id': 'L03', 'region': '제주시', 'type': '굿', 'figures': const [],
      'title': '세경본풀이', 'subtitle': '농경 신화', 'badge': '본풀이',
      'oneline': '자청비 이야기', 'body': '농경의 신 자청비의 내력.',
      'location': '전승(특정 장소 아님)', 'addr': null,
      'view_points': const [], 'next': const [],
      'tags': const ['농경'], 'source': '무가', 'source_url': null,
      'photo_credit': null, 'coord_approx': false, 'lat': null, 'lng': null, 'spot': null,
    },
  ],
  'packages': [
    {
      'id': 'P1', 'title': '탐라 건국 한 바퀴', 'theme': '건국 신화',
      'region': '제주시 · 서귀포시', 'duration': '하루', 'story': '솟아나 혼인하기까지.',
      'stops': [
        {'ref': 'L01', 'title': '삼성혈', 'subtitle': '탐라 건국', 'type': '신화'},
        {'ref': 'L02', 'title': '혼인지', 'subtitle': '세 신인의 혼례', 'type': '전설'},
        {'ref': 'L03', 'title': '세경본풀이', 'subtitle': '농경 신화', 'type': '굿'},
      ],
      'segments': [
        {'from_ref': 'L01', 'to_ref': 'L02', 'straight_km': 20.0, 'drive_est_min': 40, 'mode': null, 'note': null},
        {'from_ref': 'L02', 'to_ref': 'L03', 'straight_km': 5.0, 'drive_est_min': 20, 'mode': null, 'note': null},
      ],
      'land_total': {'straight_km': 25.0, 'drive_est_min': 60, 'note': '차로 한 시간쯤'},
    },
  ],
};
