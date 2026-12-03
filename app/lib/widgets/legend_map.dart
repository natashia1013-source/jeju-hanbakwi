import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

import '../models/legend.dart';
import '../theme.dart';

/// 신화 여행 지도. 위치가 있는 설화를 핀으로 찍고,
/// 코스를 고르면([route] 가 차 있으면) 그 경유지를 선으로 잇고 번호를 매깁니다.
class LegendMap extends StatelessWidget {
  const LegendMap({super.key, required this.legends, this.route = const [], this.onTap});

  /// 위치가 있는 설화 전부(바탕 핀).
  final List<LegendCard> legends;

  /// 고른 코스의 경유지(순서대로). 비어 있으면 코스 선 없이 모든 핀만 또렷하게 보입니다.
  final List<LegendCard> route;

  /// 핀을 눌렀을 때.
  final void Function(LegendCard legend)? onTap;

  static const _jejuCenter = LatLng(33.38, 126.55);

  LatLng _point(LegendCard lg) => LatLng(lg.lat!, lg.lng!);

  @override
  Widget build(BuildContext context) {
    final hasRoute = route.isNotEmpty;
    // 지도 중심·확대: 코스를 골랐으면 그 경유지들, 아니면 설화 전부의 평균 위치.
    final focus = hasRoute ? route : legends;
    final center = focus.isEmpty
        ? _jejuCenter
        : LatLng(
            focus.map((s) => s.lat!).reduce((a, b) => a + b) / focus.length,
            focus.map((s) => s.lng!).reduce((a, b) => a + b) / focus.length,
          );
    // 코스를 고르면 조금 더 당겨 보고, 전체는 섬이 다 보이게.
    final zoom = hasRoute ? 10.5 : 9.3;

    // 코스에 든 설화 id — 바탕 핀을 흐리게 할지 가립니다.
    final routeIds = {for (final lg in route) lg.id};

    return FlutterMap(
      // 고른 코스가 바뀌면 지도를 새로 만들어 중심을 다시 잡습니다.
      key: ValueKey('${hasRoute ? route.map((s) => s.id).join(',') : 'all'}:${legends.length}'),
      options: MapOptions(
        initialCenter: center,
        initialZoom: zoom,
        interactionOptions: const InteractionOptions(flags: InteractiveFlag.all & ~InteractiveFlag.rotate),
      ),
      children: [
        TileLayer(
          urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          userAgentPackageName: 'com.goldmagnet.jejuhanbakwi',
        ),
        // 코스 경로선(경유지 두 곳 이상일 때).
        if (route.length >= 2)
          PolylineLayer(
            polylines: [
              Polyline(points: [for (final lg in route) _point(lg)], color: AppColors.primary, strokeWidth: 3),
            ],
          ),
        MarkerLayer(
          markers: [
            // 바탕 핀: 코스를 골랐으면 코스에 없는 곳은 흐리게.
            for (final lg in legends)
              Marker(
                point: _point(lg),
                width: 40,
                height: 40,
                alignment: Alignment.topCenter,
                child: GestureDetector(
                  onTap: onTap == null ? null : () => onTap!(lg),
                  child: Icon(
                    Icons.location_on,
                    size: 34,
                    color: hasRoute && !routeIds.contains(lg.id)
                        ? AppColors.muted.withValues(alpha: 0.45)
                        : AppColors.primary,
                  ),
                ),
              ),
            // 코스 경유지: 순번을 단 동그라미로 덮어 그립니다.
            for (var i = 0; i < route.length; i++)
              Marker(
                point: _point(route[i]),
                width: 28,
                height: 28,
                child: GestureDetector(
                  onTap: onTap == null ? null : () => onTap!(route[i]),
                  child: Container(
                    decoration: const BoxDecoration(color: AppColors.secondary, shape: BoxShape.circle),
                    alignment: Alignment.center,
                    child: Text(
                      '${i + 1}',
                      style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w700),
                    ),
                  ),
                ),
              ),
          ],
        ),
        // 출처 표기(OSM 정책). flutter_map 기본 위젯은 좁은 폭에서 가로로 넘쳐, 짧게 직접 그립니다.
        const Align(
          alignment: Alignment.bottomRight,
          child: Padding(
            padding: EdgeInsets.all(4),
            child: ColoredBox(
              color: Color(0xCCFFFFFF),
              child: Padding(
                padding: EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                child: Text('© OpenStreetMap', style: TextStyle(fontSize: 10, color: AppColors.muted)),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
