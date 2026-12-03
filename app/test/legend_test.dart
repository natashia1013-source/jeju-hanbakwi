import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/legend.dart';
import 'package:jeju_hanbakwi/models/legend.dart';

LegendSegment seg({double? km, int? min, String? mode, String? note}) =>
    LegendSegment(fromRef: 'L01', toRef: 'L02', straightKm: km, driveEstMin: min, mode: mode, note: note);

LegendCard card({required String id, required String region, double? lat, double? lng}) => LegendCard(
      id: id, region: region, type: '신화', figures: const [], title: id, subtitle: '', badge: '',
      oneline: '', body: '', location: '', addr: null, viewPoints: const [], next: const [],
      tags: const [], source: '', sourceUrl: null, photoCredit: null,
      image: null, imageAlt: null, imageCredit: null, imageLicense: null, imageSourceUrl: null,
      coordApprox: false, lat: lat, lng: lng, spot: null,
    );

void main() {
  group('driveTimeText', () {
    test('한 시간 미만은 분만, 넘으면 시간과 분', () {
      expect(driveTimeText(45), '45분');
      expect(driveTimeText(60), '1시간');
      expect(driveTimeText(80), '1시간 20분');
    });
    test('0 이하는 빈 글자', () {
      expect(driveTimeText(0), '');
      expect(driveTimeText(-5), '');
    });
  });

  group('segmentLabel', () {
    test('보통 구간은 직선거리와 차 시간을 한 줄로', () {
      expect(segmentLabel(seg(km: 6.1, min: 10)), '직선 6.1km · 차 약 10분');
    });
    test('배·등반 구간은 수단을, 메모가 있으면 함께', () {
      expect(segmentLabel(seg(mode: '배')), '배');
      expect(segmentLabel(seg(mode: '배', note: '성산포항에서')), '배 · 성산포항에서');
      expect(segmentLabel(seg(mode: '등반')), '등반');
    });
  });

  group('totalLabel', () {
    test('차로 이동이 있으면 합계를, 없으면(배·등반) 메모만', () {
      expect(totalLabel(const LegendTotal(straightKm: 20, driveEstMin: 40, note: '')), '차로 합계 약 40분 · 직선 20.0km');
      expect(totalLabel(const LegendTotal(straightKm: 0, driveEstMin: 0, note: '섬은 걸어서')), '섬은 걸어서');
    });
  });

  group('locatedLegends / legendRegions', () {
    final legends = [
      card(id: 'L01', region: '제주시', lat: 33.5, lng: 126.5),
      card(id: 'L02', region: '서귀포시', lat: 33.4, lng: 126.9),
      card(id: 'L03', region: '제주시'), // 위치 없음
    ];
    test('위치가 있는 설화만 지도에 그린다', () {
      expect(locatedLegends(legends).map((l) => l.id), ['L01', 'L02']);
    });
    test('지역은 처음 나온 순서대로, 중복 없이', () {
      expect(legendRegions(legends), ['제주시', '서귀포시']);
    });
  });
}
