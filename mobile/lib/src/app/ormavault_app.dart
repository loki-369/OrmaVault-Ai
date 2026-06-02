import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/theme/app_theme.dart';
import '../features/admin/admin_screen.dart';
import '../features/auth/auth_screen.dart';
import '../features/chat/chat_screen.dart';
import '../features/collections/collections_screen.dart';
import '../features/dashboard/dashboard_screen.dart';
import '../features/files/files_screen.dart';
import '../features/search/search_screen.dart';

class OrmaVaultApp extends StatelessWidget {
  const OrmaVaultApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'OrmaVault AI',
      theme: buildTheme(Brightness.light),
      darkTheme: buildTheme(Brightness.dark),
      routerConfig: _router,
      debugShowCheckedModeBanner: false,
    );
  }
}

final _router = GoRouter(
  initialLocation: '/',
  routes: [
    ShellRoute(
      builder: (context, state, child) => AppShell(child: child),
      routes: [
        GoRoute(path: '/', builder: (_, __) => const DashboardScreen()),
        GoRoute(path: '/files', builder: (_, __) => const FilesScreen()),
        GoRoute(path: '/search', builder: (_, __) => const SearchScreen()),
        GoRoute(path: '/chat', builder: (_, __) => const ChatScreen()),
        GoRoute(path: '/collections', builder: (_, __) => const CollectionsScreen()),
        GoRoute(path: '/admin', builder: (_, __) => const AdminScreen()),
      ],
    ),
    GoRoute(path: '/auth', builder: (_, __) => const AuthScreen()),
  ],
);

class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final destinations = const [
      NavigationDestination(icon: Icon(Icons.space_dashboard_outlined), selectedIcon: Icon(Icons.space_dashboard), label: 'Home'),
      NavigationDestination(icon: Icon(Icons.folder_outlined), selectedIcon: Icon(Icons.folder), label: 'Files'),
      NavigationDestination(icon: Icon(Icons.search), label: 'Search'),
      NavigationDestination(icon: Icon(Icons.auto_awesome_outlined), selectedIcon: Icon(Icons.auto_awesome), label: 'Chat'),
      NavigationDestination(icon: Icon(Icons.collections_bookmark_outlined), selectedIcon: Icon(Icons.collections_bookmark), label: 'Collections'),
      NavigationDestination(icon: Icon(Icons.admin_panel_settings_outlined), selectedIcon: Icon(Icons.admin_panel_settings), label: 'Admin'),
    ];

    final index = _locationToIndex(GoRouterState.of(context).uri.path);
    if (width >= 900) {
      return Scaffold(
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: index,
              extended: width >= 1180,
              onDestinationSelected: (value) => context.go(_indexToLocation(value)),
              labelType: width >= 1180 ? NavigationRailLabelType.none : NavigationRailLabelType.all,
              leading: const Padding(
                padding: EdgeInsets.symmetric(vertical: 20),
                child: CircleAvatar(child: Text('O')),
              ),
              destinations: destinations
                  .map((item) => NavigationRailDestination(icon: item.icon, selectedIcon: item.selectedIcon, label: Text(item.label)))
                  .toList(),
            ),
            const VerticalDivider(width: 1),
            Expanded(child: child),
          ],
        ),
      );
    }

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: index.clamp(0, 4),
        onDestinationSelected: (value) => context.go(_indexToLocation(value)),
        destinations: destinations.take(5).toList(),
      ),
    );
  }
}

int _locationToIndex(String location) {
  if (location.startsWith('/files')) return 1;
  if (location.startsWith('/search')) return 2;
  if (location.startsWith('/chat')) return 3;
  if (location.startsWith('/collections')) return 4;
  if (location.startsWith('/admin')) return 5;
  return 0;
}

String _indexToLocation(int index) => switch (index) {
      1 => '/files',
      2 => '/search',
      3 => '/chat',
      4 => '/collections',
      5 => '/admin',
      _ => '/',
    };
