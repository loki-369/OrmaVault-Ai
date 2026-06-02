import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/providers.dart';
import '../dashboard/dashboard_screen.dart';
import '../files/memory_card.dart';

class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});

  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final controller = TextEditingController();
  List<dynamic> results = [];
  bool loading = false;

  @override
  Widget build(BuildContext context) {
    return ScreenScaffold(
      title: 'Search',
      subtitle: 'Ask for memories in natural language',
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          SearchBar(
            controller: controller,
            hintText: 'Find train tickets from last month',
            leading: const Icon(Icons.search),
            trailing: [
              IconButton(
                onPressed: _search,
                icon: loading ? const SizedBox.square(dimension: 20, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.arrow_forward),
              ),
            ],
            onSubmitted: (_) => _search(),
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            children: ['10th standard certificate', 'Electricity bills from 2025', 'Flutter screenshots', 'Startup idea notes']
                .map((text) => ActionChip(label: Text(text), onPressed: () => setState(() => controller.text = text)))
                .toList(),
          ),
          const SizedBox(height: 24),
          ...results.map((item) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: MemoryCard(file: item['file'] as Map<String, dynamic>),
              )),
        ],
      ),
    );
  }

  Future<void> _search() async {
    setState(() => loading = true);
    try {
      final response = await ref.read(apiClientProvider).post('/search', {'query': controller.text, 'limit': 10});
      setState(() => results = response['results'] as List<dynamic>);
    } finally {
      setState(() => loading = false);
    }
  }
}
