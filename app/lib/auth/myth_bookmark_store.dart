import 'package:flutter/foundation.dart';

import '../models/myth.dart';
import '../myth_logic.dart';

const List<String> mythThemeCategories = [
  '창세·거인',
  '신당·본풀이',
  '바다·바람',
  '산·오름·폭포',
  '마을·인물 전설',
];

class MythBookmark {
  const MythBookmark({
    required this.id,
    required this.title,
    required this.place,
    required this.region,
    required this.themeCategory,
    required this.hero,
    required this.summary,
  });

  final String id;
  final String title;
  final String place;
  final String region;
  final String themeCategory;
  final String hero;
  final String summary;

  factory MythBookmark.fromStory(MythStory story) {
    final region = regionOf(story);
    return MythBookmark(
      id: story.id,
      title: story.title,
      place: story.place ?? story.title,
      region: region,
      themeCategory: classifyMythTheme(story),
      hero: story.hero,
      summary: story.summary,
    );
  }
}

class BookmarkGroup {
  const BookmarkGroup({required this.label, required this.items});
  final String label;
  final List<MythBookmark> items;
}

String classifyMythTheme(MythStory story) {
  final text = '${story.title} ${story.hero} ${story.summary} ${story.place ?? ''}';
  if (RegExp(r'설문대|삼신인|삼성혈|혼인지|삼사석|오백장군|천지왕|창세|개국').hasMatch(text)) {
    return '창세·거인';
  }
  if (story.kind == '본풀이' || RegExp(r'본향당|당굿|할망당|불돗당|조로궤당|새당|산천단|본풀이|좌정').hasMatch(text)) {
    return '신당·본풀이';
  }
  if (RegExp(r'영등|바다|비양도|우도|마라도|차귀도|용두암|용궁|포구|외돌개|절부암|두럭산|섶섬|파도|해녀|표류').hasMatch(text)) {
    return '바다·바람';
  }
  if (RegExp(r'한라산|영실|백록담|오름|산방산|폭포|천지연|정방|천제연|엉또|계곡|굴|바위|숲').hasMatch(text)) {
    return '산·오름·폭포';
  }
  return '마을·인물 전설';
}

class SavedCourseStop {
  const SavedCourseStop({
    required this.id,
    required this.place,
    required this.story,
    required this.chapter,
    required this.time,
  });

  final String id;
  final String place;
  final String story;
  final String chapter;
  final String time;
}

class SavedCourseDay {
  const SavedCourseDay({required this.day, required this.title, required this.stops});
  final int day;
  final String title;
  final List<SavedCourseStop> stops;
}

class SavedMythCourse {
  const SavedMythCourse({
    required this.id,
    required this.title,
    required this.source,
    required this.summary,
    required this.days,
  });

  final String id;
  final String title;
  final String source;
  final String summary;
  final List<SavedCourseDay> days;

  int get stopCount => days.fold(0, (sum, d) => sum + d.stops.length);
}

/// 설화 북마크(찜하기) + 저장한 신화 코스 저장소.
class MythBookmarkStore extends ChangeNotifier {
  final List<MythBookmark> _items = [];
  final List<SavedMythCourse> _courses = [];

  List<MythBookmark> get items => List.unmodifiable(_items);
  int get count => _items.length;

  List<SavedMythCourse> get courses => List.unmodifiable(_courses);
  int get courseCount => _courses.length;

  void saveCourse(SavedMythCourse course) {
    _courses.insert(0, course);
    if (_courses.length > 10) _courses.removeLast();
    notifyListeners();
  }

  void updateCourse(SavedMythCourse updated) {
    final idx = _courses.indexWhere((c) => c.id == updated.id);
    if (idx >= 0) {
      _courses[idx] = updated;
      notifyListeners();
    }
  }

  void removeCourse(String id) {
    final before = _courses.length;
    _courses.removeWhere((c) => c.id == id);
    if (_courses.length != before) notifyListeners();
  }

  bool isBookmarked(String storyId) => _items.any((e) => e.id == storyId);

  bool toggleStory(MythStory story) {
    final idx = _items.indexWhere((e) => e.id == story.id);
    if (idx >= 0) {
      _items.removeAt(idx);
      notifyListeners();
      return false;
    }
    _items.insert(0, MythBookmark.fromStory(story));
    notifyListeners();
    return true;
  }

  void remove(String storyId) {
    final before = _items.length;
    _items.removeWhere((e) => e.id == storyId);
    if (_items.length != before) notifyListeners();
  }

  List<BookmarkGroup> groupByRegion() {
    final map = <String, List<MythBookmark>>{};
    for (final item in _items) {
      map.putIfAbsent(item.region, () => []).add(item);
    }
    return [
      for (final r in mythRegions)
        if (map[r] case final list? when list.isNotEmpty) BookmarkGroup(label: r, items: list),
      for (final entry in map.entries)
        if (!mythRegions.contains(entry.key)) BookmarkGroup(label: entry.key, items: entry.value),
    ];
  }

  List<BookmarkGroup> groupByTheme() {
    final map = <String, List<MythBookmark>>{};
    for (final item in _items) {
      map.putIfAbsent(item.themeCategory, () => []).add(item);
    }
    return [
      for (final t in mythThemeCategories)
        if (map[t] case final list? when list.isNotEmpty) BookmarkGroup(label: t, items: list),
    ];
  }

  static String buildPrompt(List<MythBookmark> items, {String? groupLabel}) {
    if (items.isEmpty) {
      return '제주 설화를 따라 걷는 1박 2일 신화 여행 코스를 추천해 줘.';
    }
    final places = items.map((e) => '${e.place}(${e.title})').take(6).join(', ');
    final scope = groupLabel != null && groupLabel.isNotEmpty ? '[$groupLabel] ' : '';
    return '내가 찜해 둔 $scope제주 설화($places)를 하나의 이야기 흐름처럼 따라 걸을 수 있는 여행 코스를 추천해 줘.';
  }
}
