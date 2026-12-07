import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../i18n.dart';
import '../theme.dart';
import 'explore_screen.dart';
import 'home_screen.dart';
import 'my_trips_screen.dart';
import 'myth/myth_screen.dart';
import 'planner_screen.dart';
import 'topics/topics_screen.dart';

/// 탭 6개를 담는 틀. 좁은 화면은 하단 탭, 넓은 화면(웹)은 왼쪽 메뉴.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  bool _darkMyth = false;

  void _updateMythContrast(bool dark) => setState(() => _darkMyth = dark);

  static const _tabIcons = [
    (icon: Icons.home_outlined, selected: Icons.home),
    (icon: Icons.explore_outlined, selected: Icons.explore),
    (icon: Icons.auto_stories_outlined, selected: Icons.auto_stories),
    (icon: Icons.auto_awesome_outlined, selected: Icons.auto_awesome),
    (icon: Icons.business_outlined, selected: Icons.business),
    (icon: Icons.luggage_outlined, selected: Icons.luggage),
  ];

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    final lang = scope.lang;
    return ListenableBuilder(
      listenable: Listenable.merge([shell, lang]),
      builder: (context, _) {
        final s = lang.t;
        final labels = s.tabLabels;
        // IndexedStack: 탭을 바꿔도 각 화면이 상태(검색 결과, 입력 중인 글)를 유지합니다.
        final body = IndexedStack(
          index: shell.tab,
          children: [
            const HomeScreen(),
            const ExploreScreen(),
            MythScreen(onNavigationContrastChanged: _updateMythContrast),
            const PlannerScreen(),
            const TopicsScreen(),
            const MyTripsScreen(),
          ],
        );
        final wide = MediaQuery.sizeOf(context).width >= 768;
        if (wide) {
          return Scaffold(
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: shell.tab,
                  onDestinationSelected: shell.goTab,
                  labelType: NavigationRailLabelType.all,
                  backgroundColor: AppColors.islandSky,
                  leading: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 6),
                    child: Column(
                      children: [
                        Text(
                          s.brandName,
                          textAlign: TextAlign.center,
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primary),
                        ),
                        const SizedBox(height: 8),
                        LangMenuButton(controller: lang),
                      ],
                    ),
                  ),
                  destinations: [
                    for (var i = 0; i < _tabIcons.length; i++)
                      NavigationRailDestination(
                        icon: Icon(_tabIcons[i].icon),
                        selectedIcon: Icon(_tabIcons[i].selected),
                        label: Text(labels[i]),
                      ),
                  ],
                ),
                const VerticalDivider(width: 1, color: AppColors.line),
                Expanded(child: body),
              ],
            ),
          );
        }
        final dark = shell.tab == 2 && _darkMyth;
        return Scaffold(
          body: body,
          bottomNavigationBar: NavigationBarTheme(
            data: dark ? darkNavigationBarTheme : NavigationBarTheme.of(context),
            child: NavigationBar(
              selectedIndex: shell.tab,
              onDestinationSelected: shell.goTab,
              destinations: [
                for (var i = 0; i < _tabIcons.length; i++)
                  NavigationDestination(
                    icon: Icon(_tabIcons[i].icon),
                    selectedIcon: Icon(_tabIcons[i].selected),
                    label: labels[i],
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}
