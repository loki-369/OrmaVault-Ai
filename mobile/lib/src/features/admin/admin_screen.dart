import 'package:flutter/material.dart';

import '../dashboard/dashboard_screen.dart';

class AdminScreen extends StatelessWidget {
  const AdminScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const ScreenScaffold(
      title: 'Admin',
      subtitle: 'User management, analytics, storage, and AI usage monitoring',
      child: Padding(
        padding: EdgeInsets.all(20),
        child: Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            StatTile(label: 'Users', value: 'API', icon: Icons.people_outline),
            StatTile(label: 'Storage', value: 'Live', icon: Icons.storage_outlined),
            StatTile(label: 'AI usage', value: 'Tracked', icon: Icons.auto_graph_outlined),
          ],
        ),
      ),
    );
  }
}
