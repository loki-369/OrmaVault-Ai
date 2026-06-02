import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/providers.dart';
import '../files/memory_card.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dashboard = ref.watch(dashboardProvider);
    return ScreenScaffold(
      title: 'OrmaVault AI',
      subtitle: 'Your personal digital memory vault',
      child: dashboard.when(
        data: (data) => _DashboardContent(data: data),
        error: (error, _) => EmptyState(title: 'Connect your API', message: error.toString()),
        loading: () => const Center(child: CircularProgressIndicator()),
      ),
    );
  }
}

class _DashboardContent extends StatelessWidget {
  const _DashboardContent({required this.data});
  final Map<String, dynamic> data;

  @override
  Widget build(BuildContext context) {
    final stats = data['stats'] as Map<String, dynamic>? ?? {};
    final recent = data['recentUploads'] as List<dynamic>? ?? [];
    final categories = data['categories'] as List<dynamic>? ?? [];

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            StatTile(label: 'Total files', value: '${stats['total_files'] ?? 0}', icon: Icons.folder_copy_outlined),
            StatTile(label: 'Storage', value: _formatBytes(stats['storage_used'] ?? 0), icon: Icons.cloud_outlined),
            StatTile(label: 'Memory score', value: '${data['insights']?['memoryScoreAverage'] ?? 0}', icon: Icons.psychology_outlined),
          ],
        ),
        const SizedBox(height: 24),
        Text('Categories', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: categories.map((item) => Chip(label: Text('${item['category_name']} · ${item['total']}'))).toList(),
        ),
        const SizedBox(height: 24),
        Text('Recent memories', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        ...recent.map((file) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: MemoryCard(file: file as Map<String, dynamic>),
            )),
      ],
    );
  }
}

class StatTile extends StatelessWidget {
  const StatTile({super.key, required this.label, required this.value, required this.icon});
  final String label;
  final String value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 220,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Icon(icon, color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(value, style: Theme.of(context).textTheme.headlineSmall),
                  Text(label, style: Theme.of(context).textTheme.bodySmall),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

String _formatBytes(Object value) {
  final bytes = int.tryParse(value.toString()) ?? 0;
  if (bytes > 1000000000) return '${(bytes / 1000000000).toStringAsFixed(1)} GB';
  if (bytes > 1000000) return '${(bytes / 1000000).toStringAsFixed(1)} MB';
  return '${(bytes / 1000).toStringAsFixed(1)} KB';
}

class ScreenScaffold extends StatelessWidget {
  const ScreenScaffold({super.key, required this.title, required this.child, this.subtitle});
  final String title;
  final String? subtitle;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return CustomScrollView(
      slivers: [
        SliverAppBar.large(
          title: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title),
              if (subtitle != null) Text(subtitle!, style: Theme.of(context).textTheme.bodyMedium),
            ],
          ),
        ),
        SliverFillRemaining(child: child),
      ],
    );
  }
}

class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.title, required this.message});
  final String title;
  final String message;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 460),
        child: Card(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.auto_awesome, size: 40, color: Theme.of(context).colorScheme.primary),
                const SizedBox(height: 12),
                Text(title, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 8),
                Text(message, textAlign: TextAlign.center),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
