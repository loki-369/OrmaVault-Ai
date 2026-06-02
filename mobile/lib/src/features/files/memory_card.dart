import 'package:flutter/material.dart';

class MemoryCard extends StatelessWidget {
  const MemoryCard({super.key, required this.file});
  final Map<String, dynamic> file;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: CircleAvatar(child: Icon(_iconFor(file['mime_type']?.toString() ?? ''))),
        title: Text(file['original_name']?.toString() ?? 'Untitled memory', maxLines: 1, overflow: TextOverflow.ellipsis),
        subtitle: Text(file['short_summary']?.toString() ?? file['category_name']?.toString() ?? 'Memory', maxLines: 2, overflow: TextOverflow.ellipsis),
        trailing: Chip(label: Text(file['category_name']?.toString() ?? 'Other')),
      ),
    );
  }
}

IconData _iconFor(String mimeType) {
  if (mimeType.startsWith('image/')) return Icons.image_outlined;
  if (mimeType.startsWith('audio/')) return Icons.mic_none;
  if (mimeType.contains('pdf')) return Icons.picture_as_pdf_outlined;
  return Icons.description_outlined;
}
