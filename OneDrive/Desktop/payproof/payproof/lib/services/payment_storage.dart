import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class PaymentStorage {
  static const String _historyKey = 'payment_history';
  static const String _messagesKey = 'bank_messages';
  static const String _usedKey = 'used_messages';

  // Save a payment verification attempt.
  static Future<void> savePayment({
    required String amount,
    required String transactionId,
    required String status,
    String? bankMessage,
  }) async {
    final prefs = await SharedPreferences.getInstance();

    List<String> records = prefs.getStringList(_historyKey) ?? [];

    final payment = {
      'amount': amount,
      'transactionId': transactionId,
      'status': status,
      'date': DateTime.now().toIso8601String(),
      'bankMessage': bankMessage ?? '',
    };

    records.insert(0, jsonEncode(payment));

    await prefs.setStringList(_historyKey, records);
  }

  // Retrieve payment history.
  static Future<List<Map<String, dynamic>>> getPayments() async {
    final prefs = await SharedPreferences.getInstance();

    List<String> records = prefs.getStringList(_historyKey) ?? [];

    return records.map((record) {
      return Map<String, dynamic>.from(jsonDecode(record));
    }).toList();
  }

  // Save a simulated bank message.
  static Future<void> saveBankMessage({
    required String message,
    required double amount,
    required String transactionId,
    required bool isCredit,
  }) async {
    final prefs = await SharedPreferences.getInstance();

    List<String> records = prefs.getStringList(_messagesKey) ?? [];

    final bankMessage = {
      'message': message,
      'amount': amount,
      'transactionId': transactionId,
      'isCredit': isCredit,
      'date': DateTime.now().toIso8601String(),
    };

    records.insert(0, jsonEncode(bankMessage));

    await prefs.setStringList(_messagesKey, records);
  }

  // Retrieve saved bank messages (newest first).
  static Future<List<Map<String, dynamic>>> getBankMessages() async {
    final prefs = await SharedPreferences.getInstance();

    List<String> records = prefs.getStringList(_messagesKey) ?? [];

    return records.map((record) {
      return Map<String, dynamic>.from(jsonDecode(record));
    }).toList();
  }

  // Keys of bank messages already used to confirm a payment.
  static Future<Set<String>> getUsedKeys() async {
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(_usedKey) ?? []).toSet();
  }

  static Future<void> markMessageUsed(String key) async {
    final prefs = await SharedPreferences.getInstance();
    final list = prefs.getStringList(_usedKey) ?? [];
    if (!list.contains(key)) {
      list.add(key);
      await prefs.setStringList(_usedKey, list);
    }
  }

  // Remove all saved bank messages and their used status.
  // Payment history is kept.
  static Future<void> clearBankMessages() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_messagesKey);
    await prefs.remove(_usedKey);
  }
}