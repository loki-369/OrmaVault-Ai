import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/providers.dart';
import '../dashboard/dashboard_screen.dart';
import 'memory_card.dart';

class FilesScreen extends ConsumerWidget {
  const FilesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final files = ref.watch(filesProvider);
    return ScreenScaffold(
      title: 'Files',
      subtitle: 'Upload, preview, filter, and organize memories',
      child: files.when(
        data: (items) => ListView(
          padding: const EdgeInsets.all(20),
          children: [
            FilledButton.icon(
              onPressed: () async => FilePicker.platform.pickFiles(allowMultiple: false),
              icon: const Icon(Icons.upload_file),
              label: const Text('Choose file'),
            ),
            const SizedBox(height: 16),
            ...items.map((file) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: MemoryCard(file: file as Map<String, dynamic>),
                )),
          ],
        ),
        error: (error, _) => EmptyState(title: 'No files yet', message: error.toString()),
        loading: () => const Center(child: CircularProgressIndicator()),
      ),
    );
  }
}
