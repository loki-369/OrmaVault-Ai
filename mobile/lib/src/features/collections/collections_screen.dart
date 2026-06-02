import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/providers.dart';
import '../dashboard/dashboard_screen.dart';

class CollectionsScreen extends ConsumerWidget {
  const CollectionsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final collections = ref.watch(collectionsProvider);
    return ScreenScaffold(
      title: 'Collections',
      subtitle: 'Education, finance, travel, work, and personal spaces',
      child: collections.when(
        data: (items) => GridView.builder(
          padding: const EdgeInsets.all(20),
          gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 280, mainAxisExtent: 150, crossAxisSpacing: 12, mainAxisSpacing: 12),
          itemCount: items.length,
          itemBuilder: (context, index) {
            final item = items[index] as Map<String, dynamic>;
            return Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(Icons.collections_bookmark_outlined),
                    const Spacer(),
                    Text(item['name'].toString(), style: Theme.of(context).textTheme.titleMedium),
                    Text(item['description']?.toString() ?? 'Smart collection'),
                  ],
                ),
              ),
            );
          },
        ),
        error: (error, _) => EmptyState(title: 'Collections are ready', message: error.toString()),
        loading: () => const Center(child: CircularProgressIndicator()),
      ),
    );
  }
}
