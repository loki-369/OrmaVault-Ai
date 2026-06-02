import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/providers.dart';
import '../dashboard/dashboard_screen.dart';

class ChatScreen extends ConsumerStatefulWidget {
  const ChatScreen({super.key});

  @override
  ConsumerState<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends ConsumerState<ChatScreen> {
  final controller = TextEditingController();
  final messages = <({String role, String text})>[];
  bool loading = false;

  @override
  Widget build(BuildContext context) {
    return ScreenScaffold(
      title: 'AI Assistant',
      subtitle: 'RAG chat over your private memories',
      child: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(20),
              itemCount: messages.length,
              itemBuilder: (context, index) {
                final message = messages[index];
                final isUser = message.role == 'user';
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Card(
                    color: isUser ? Theme.of(context).colorScheme.primaryContainer : null,
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Text(message.text),
                    ),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: controller,
                    decoration: const InputDecoration(hintText: 'What files mention Flutter?'),
                    onSubmitted: (_) => _send(),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton.icon(
                  onPressed: loading ? null : _send,
                  icon: const Icon(Icons.send),
                  label: const Text('Ask'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _send() async {
    final text = controller.text.trim();
    if (text.isEmpty) return;
    setState(() {
      messages.add((role: 'user', text: text));
      controller.clear();
      loading = true;
    });
    try {
      final response = await ref.read(apiClientProvider).post('/chat', {'message': text, 'limit': 6});
      setState(() => messages.add((role: 'assistant', text: response['answer'].toString())));
    } finally {
      setState(() => loading = false);
    }
  }
}
