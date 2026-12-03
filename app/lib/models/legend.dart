import 'spot.dart';

/// 제주 설화 카드와 패키지 코스(`GET /legends`, docs/api.md 의 모양과 1:1).
/// 설화는 사실이 아니라 전승이고, 신규 장소의 좌표·거리는 대략값입니다.
class LegendGuide {
  final List<LegendCard> legends;
  final List<LegendPackage> packages;

  const LegendGuide({required this.legends, required this.packages});

  factory LegendGuide.fromJson(Map<String, dynamic> json) => LegendGuide(
        legends: [for (final e in json['legends'] as List) LegendCard.fromJson(e as Map<String, dynamic>)],
        packages: [for (final e in json['packages'] as List) LegendPackage.fromJson(e as Map<String, dynamic>)],
      );
}

/// 이 설화에서 이어지는 다음 장소·이야기 추천.
class LegendNext {
  final String place;
  final String why;

  const LegendNext({required this.place, required this.why});

  factory LegendNext.fromJson(Map<String, dynamic> json) =>
      LegendNext(place: json['place'] as String, why: json['why'] as String);
}

/// 관광지에 얽힌 설화 한 장(사진 속 카드 양식).
/// 같은 이름의 관광지가 DB 에 있으면 [spot] 에 사진·위치가 붙습니다(없으면 null).
/// 지도에 찍을 위치는 [lat]·[lng](둘 다 있어야 함). [coordApprox] 가 true 면 대략값입니다.
class LegendCard {
  final String id;
  final String region;
  final String type; // 신화 · 전설 · 본풀이 · 당신화 · 굿 …
  final List<String> figures;
  final String title;
  final String subtitle;
  final String badge;
  final String oneline;
  final String body;
  final String location;
  final String? addr;
  final List<String> viewPoints;
  final List<LegendNext> next;
  final List<String> tags;
  final String source;
  final String? sourceUrl;
  final String? photoCredit;
  // 설화 삽화(서버가 /photos/legends 로 제공). 없으면 null → 대체 그림. AI 그림은 [imageCredit] 로 알립니다.
  final String? image;
  final String? imageAlt;
  final String? imageCredit;
  final String? imageLicense;
  final String? imageSourceUrl;
  final bool coordApprox;
  final double? lat;
  final double? lng;
  final Spot? spot;

  const LegendCard({
    required this.id,
    required this.region,
    required this.type,
    required this.figures,
    required this.title,
    required this.subtitle,
    required this.badge,
    required this.oneline,
    required this.body,
    required this.location,
    required this.addr,
    required this.viewPoints,
    required this.next,
    required this.tags,
    required this.source,
    required this.sourceUrl,
    required this.photoCredit,
    required this.image,
    required this.imageAlt,
    required this.imageCredit,
    required this.imageLicense,
    required this.imageSourceUrl,
    required this.coordApprox,
    required this.lat,
    required this.lng,
    required this.spot,
  });

  /// 지도에 그릴 수 있는지(위치가 둘 다 있는지).
  bool get hasLocation => lat != null && lng != null;

  factory LegendCard.fromJson(Map<String, dynamic> json) => LegendCard(
        id: json['id'] as String,
        region: (json['region'] ?? '') as String,
        type: (json['type'] ?? '') as String,
        figures: ((json['figures'] ?? const []) as List).cast<String>(),
        title: json['title'] as String,
        subtitle: (json['subtitle'] ?? '') as String,
        badge: (json['badge'] ?? '') as String,
        oneline: (json['oneline'] ?? '') as String,
        body: (json['body'] ?? '') as String,
        location: (json['location'] ?? '') as String,
        addr: json['addr'] as String?,
        viewPoints: ((json['view_points'] ?? const []) as List).cast<String>(),
        next: [for (final e in (json['next'] ?? const []) as List) LegendNext.fromJson(e as Map<String, dynamic>)],
        tags: ((json['tags'] ?? const []) as List).cast<String>(),
        source: (json['source'] ?? '') as String,
        sourceUrl: json['source_url'] as String?,
        photoCredit: json['photo_credit'] as String?,
        image: json['image'] as String?,
        imageAlt: json['image_alt'] as String?,
        imageCredit: json['image_credit'] as String?,
        imageLicense: json['image_license'] as String?,
        imageSourceUrl: json['image_source_url'] as String?,
        coordApprox: (json['coord_approx'] ?? false) as bool,
        // 서버가 정수로 줄 수도 있어 num 으로 받아 double 로 바꿉니다.
        lat: (json['lat'] as num?)?.toDouble(),
        lng: (json['lng'] as num?)?.toDouble(),
        spot: json['spot'] == null ? null : Spot.fromJson(json['spot'] as Map<String, dynamic>),
      );
}

/// 패키지 코스의 경유지 하나(설화 거점). [ref] 는 LegendCard.id.
class LegendStop {
  final String ref;
  final String title;
  final String subtitle;
  final String type;

  const LegendStop({required this.ref, required this.title, required this.subtitle, required this.type});

  factory LegendStop.fromJson(Map<String, dynamic> json) => LegendStop(
        ref: json['ref'] as String,
        title: json['title'] as String,
        subtitle: (json['subtitle'] ?? '') as String,
        type: (json['type'] ?? '') as String,
      );
}

/// 경유지 사이 한 구간. [mode] 가 "배"·"등반"이면 차로 이동이 아니라 [driveEstMin] 이 없습니다.
class LegendSegment {
  final String fromRef;
  final String toRef;
  final double? straightKm;
  final int? driveEstMin;
  final String? mode;
  final String? note;

  const LegendSegment({
    required this.fromRef,
    required this.toRef,
    required this.straightKm,
    required this.driveEstMin,
    required this.mode,
    required this.note,
  });

  factory LegendSegment.fromJson(Map<String, dynamic> json) => LegendSegment(
        fromRef: json['from_ref'] as String,
        toRef: json['to_ref'] as String,
        straightKm: (json['straight_km'] as num?)?.toDouble(),
        driveEstMin: (json['drive_est_min'] as num?)?.toInt(),
        mode: json['mode'] as String?,
        note: json['note'] as String?,
      );
}

/// 패키지의 차로 이동 합계(배·등반 구간 제외).
class LegendTotal {
  final double straightKm;
  final int driveEstMin;
  final String note;

  const LegendTotal({required this.straightKm, required this.driveEstMin, required this.note});

  factory LegendTotal.fromJson(Map<String, dynamic> json) => LegendTotal(
        straightKm: (json['straight_km'] as num).toDouble(),
        driveEstMin: (json['drive_est_min'] as num).toInt(),
        note: (json['note'] ?? '') as String,
      );
}

/// 가까운 설화 거점을 동선 순서로 묶은 추천 코스.
class LegendPackage {
  final String id;
  final String title;
  final String theme;
  final String region;
  final String duration;
  final String story; // 코스에 담긴 이야기 흐름
  final List<LegendStop> stops;
  final List<LegendSegment> segments;
  final LegendTotal landTotal;

  const LegendPackage({
    required this.id,
    required this.title,
    required this.theme,
    required this.region,
    required this.duration,
    required this.story,
    required this.stops,
    required this.segments,
    required this.landTotal,
  });

  factory LegendPackage.fromJson(Map<String, dynamic> json) => LegendPackage(
        id: json['id'] as String,
        title: json['title'] as String,
        theme: (json['theme'] ?? '') as String,
        region: (json['region'] ?? '') as String,
        duration: (json['duration'] ?? '') as String,
        story: (json['story'] ?? '') as String,
        stops: [for (final e in json['stops'] as List) LegendStop.fromJson(e as Map<String, dynamic>)],
        segments: [for (final e in json['segments'] as List) LegendSegment.fromJson(e as Map<String, dynamic>)],
        landTotal: LegendTotal.fromJson(json['land_total'] as Map<String, dynamic>),
      );
}
