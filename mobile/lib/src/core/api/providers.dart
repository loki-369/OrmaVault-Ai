import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'api_client.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

final dashboardProvider = FutureProvider<Map<String, dynamic>>((ref) {
  return ref.watch(apiClientProvider).get('/dashboard');
});

final filesProvider = FutureProvider<List<dynamic>>((ref) async {
  final result = await ref.watch(apiClientProvider).get('/files');
  return result['files'] as List<dynamic>;
});

final collectionsProvider = FutureProvider<List<dynamic>>((ref) async {
  final result = await ref.watch(apiClientProvider).get('/collections');
  return result['collections'] as List<dynamic>;
});
