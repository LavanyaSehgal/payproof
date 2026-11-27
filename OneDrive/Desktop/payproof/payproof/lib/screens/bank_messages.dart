

import 'package:flutter/material.dart';
import '../core.dart';
import '../services/payment_storage.dart';

class BankMessagesScreen extends StatefulWidget {
  const BankMessagesScreen({super.key});

  @override
  State<BankMessagesScreen> createState() => _BankMessagesScreenState();
}

class _BankMessagesScreenState extends State<BankMessagesScreen> {
  final TextEditingController messageController = TextEditingController();

  BankMessage? parsedMessage;
  String result = '';
  bool isAnalyzing = false;

  List<Map<String, dynamic>> savedMessages = [];
  Set<String> usedKeys = {};

  @override
  void initState() {
    super.initState();
    loadSaved();
  }

  // Load all saved bank messages and which of them are already used.
  Future<void> loadSaved() async {
    final messages = await PaymentStorage.getBankMessages();
    final used = await PaymentStorage.getUsedKeys();

    if (!mounted) return;

    setState(() {
      savedMessages = messages;
      usedKeys = used;
    });
  }

  Future<void> analyzeMessage() async {
    final message = messageController.text.trim();

    if (message.isEmpty) {
      setState(() {
        parsedMessage = null;
        result = 'Please enter a bank message.';
      });
      return;
    }

    setState(() {
      isAnalyzing = true;
      parsedMessage = null;
      result = '';
    });

    final parsed = PaymentMatcher.parseMessage(message);

    if (parsed != null) {
      await PaymentStorage.saveBankMessage(
        message: parsed.message,
        amount: parsed.amount,
        transactionId: parsed.transactionId,
        isCredit: parsed.isCredit,
      );
    }

    if (!mounted) return;

    setState(() {
      isAnalyzing = false;
      parsedMessage = parsed;
      result = parsed == null
          ? 'Could not identify payment details.'
          : 'Message analyzed and saved successfully!';
    });

    await loadSaved();
  }

  void loadSample(String message) {
    messageController.text = message;
    analyzeMessage();
  }

  Future<void> confirmClear() async {
    final bool? ok = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Clear all messages?'),
        content: const Text(
          'This removes all saved bank messages and their used status. '
          'Payment history is kept.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Clear'),
          ),
        ],
      ),
    );

    if (ok == true) {
      await PaymentStorage.clearBankMessages();

      if (!mounted) return;

      setState(() {
        parsedMessage = null;
        result = '';
      });

      await loadSaved();
    }
  }

  String formatDate(dynamic value) {
    final date = DateTime.tryParse(value?.toString() ?? '');
    if (date == null) return 'Date unavailable';

    final d = date.toLocal();
    final day = d.day.toString().padLeft(2, '0');
    final month = d.month.toString().padLeft(2, '0');
    final hour = d.hour.toString().padLeft(2, '0');
    final minute = d.minute.toString().padLeft(2, '0');

    return '$day/$month/${d.year}  $hour:$minute';
  }

  @override
  void dispose() {
    messageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bool isCredit = parsedMessage?.isCredit ?? false;

    return Scaffold(
      backgroundColor: const Color(0xFFF5F8F7),
      appBar: AppBar(
        title: const Text(
          'Bank Messages',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        backgroundColor: const Color(0xFF176B57),
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            const Text(
              'Simulated Bank SMS',
              style: TextStyle(
                fontSize: 23,
                fontWeight: FontWeight.bold,
                color: Color(0xFF183D35),
              ),
            ),

            const SizedBox(height: 8),

            const Text(
              'Enter a bank message to extract payment details '
              'and save it for verification.',
              style: TextStyle(
                fontSize: 14,
                color: Colors.black54,
                height: 1.5,
              ),
            ),

            const SizedBox(height: 22),

            // Information card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(15),
              decoration: BoxDecoration(
                color: const Color(0xFFE5F3EE),
                borderRadius: BorderRadius.circular(14),
              ),
              child: const Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(Icons.info_outline, color: Color(0xFF176B57)),
                  SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      'This is a demo feature. Messages are entered '
                      'manually and do not come directly from your bank.',
                      style: TextStyle(
                        fontSize: 13,
                        color: Color(0xFF245B4C),
                        height: 1.5,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 22),

            // Message input card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.04),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Enter Bank Message',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.bold,
                    ),
                  ),

                  const SizedBox(height: 14),

                  TextField(
                    controller: messageController,
                    maxLines: 4,
                    decoration: InputDecoration(
                      hintText: 'Enter bank SMS here...',
                      filled: true,
                      fillColor: const Color(0xFFF7F9F8),
                      alignLabelWithHint: true,
                      prefixIcon: const Padding(
                        padding: EdgeInsets.only(bottom: 55),
                        child: Icon(
                          Icons.message_outlined,
                          color: Color(0xFF176B57),
                        ),
                      ),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),

                  const SizedBox(height: 18),

                  SizedBox(
                    width: double.infinity,
                    height: 50,
                    child: ElevatedButton.icon(
                      onPressed: isAnalyzing ? null : analyzeMessage,
                      icon: isAnalyzing
                          ? const SizedBox(
                              height: 18,
                              width: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.analytics_outlined),
                      label: Text(
                        isAnalyzing ? 'Analyzing...' : 'Analyze Message',
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF176B57),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 25),

            // Sample messages
            const Text(
              'Try Sample Messages',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Color(0xFF183D35),
              ),
            ),

            const SizedBox(height: 12),

            _buildSampleButton(
              title: '₹500 Received',
              subtitle: 'Sample credited bank message',
              icon: Icons.arrow_downward,
              color: Colors.green,
              onTap: () => loadSample(
                'Your A/c credited with INR 500. '
                'UPI Ref: PAY123456',
              ),
            ),

            const SizedBox(height: 10),

            _buildSampleButton(
              title: '₹300 Debited',
              subtitle: 'Sample debited bank message',
              icon: Icons.arrow_upward,
              color: Colors.red,
              onTap: () => loadSample(
                'Your A/c debited with INR 300. '
                'UPI Ref: PAY789012',
              ),
            ),

            // Result message
            if (result.isNotEmpty) ...[
              const SizedBox(height: 22),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: parsedMessage != null
                      ? const Color(0xFFE5F3EE)
                      : const Color(0xFFFFEEEE),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    Icon(
                      parsedMessage != null
                          ? Icons.check_circle
                          : Icons.error_outline,
                      color: parsedMessage != null ? Colors.green : Colors.red,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        result,
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: parsedMessage != null
                              ? const Color(0xFF176B57)
                              : Colors.red,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],

            // Extracted details
            if (parsedMessage != null) ...[
              const SizedBox(height: 20),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.04),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.receipt_long, color: Color(0xFF176B57)),
                        SizedBox(width: 10),
                        Text(
                          'Extracted Details',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    _buildDetail(
                      'Amount',
                      '₹${parsedMessage!.amount.toStringAsFixed(2)}',
                    ),
                    const Divider(height: 25),
                    _buildDetail(
                      'Transaction ID',
                      parsedMessage!.transactionId,
                    ),
                    const Divider(height: 25),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Payment Type',
                          style: TextStyle(
                            color: Colors.black54,
                            fontSize: 14,
                          ),
                        ),
                        Row(
                          children: [
                            Icon(
                              isCredit
                                  ? Icons.arrow_downward
                                  : Icons.arrow_upward,
                              size: 17,
                              color: isCredit ? Colors.green : Colors.red,
                            ),
                            const SizedBox(width: 5),
                            Text(
                              isCredit ? 'Money Received' : 'Money Debited',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: isCredit ? Colors.green : Colors.red,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 15),
                    const Text(
                      'This extracted information is based on the '
                      'manually entered demo message.',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.black45,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],

            const SizedBox(height: 28),

            // SAVED MESSAGES
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Saved Messages (${savedMessages.length})',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF183D35),
                    ),
                  ),
                ),
                if (savedMessages.isNotEmpty)
                  TextButton.icon(
                    onPressed: confirmClear,
                    icon: const Icon(Icons.delete_outline, size: 18),
                    label: const Text('Clear all'),
                    style: TextButton.styleFrom(
                      foregroundColor: Colors.red,
                    ),
                  ),
              ],
            ),

            const SizedBox(height: 12),

            if (savedMessages.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: Colors.black12),
                ),
                child: const Text(
                  'No saved messages yet. Analyze a message above and it '
                  'will appear here.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.black54, fontSize: 13),
                ),
              )
            else
              ...savedMessages.map(_buildSavedItem),

            const SizedBox(height: 25),
          ],
        ),
      ),
    );
  }

  // One row in the saved messages list.
  Widget _buildSavedItem(Map<String, dynamic> m) {
    final bool credit = m['isCredit'] == true;
    final String key = '${m['date']}|${m['message']}';
    final bool used = usedKeys.contains(key);
    final double amount = (m['amount'] as num?)?.toDouble() ?? 0.0;

    final Color color = credit ? Colors.green : Colors.red;

    final String tag = !credit
        ? 'Debit'
        : used
            ? 'Used'
            : 'Unused';

    final MaterialColor tagColor = !credit
        ? Colors.grey
        : used
            ? Colors.orange
            : Colors.green;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.black12),
      ),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: color.withOpacity(0.12),
            child: Icon(
              credit ? Icons.arrow_downward : Icons.arrow_upward,
              color: color,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '₹${amount.toStringAsFixed(2)}',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 17,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'ID: ${m['transactionId']}',
                  style: const TextStyle(fontSize: 12, color: Colors.black54),
                ),
                const SizedBox(height: 2),
                Text(
                  formatDate(m['date']),
                  style: const TextStyle(fontSize: 12, color: Colors.black45),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 6),
            decoration: BoxDecoration(
              color: tagColor.withOpacity(0.14),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              tag,
              style: TextStyle(
                color: tagColor.shade700,
                fontSize: 12,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSampleButton({
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: isAnalyzing ? null : onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: Colors.black12),
        ),
        child: Row(
          children: [
            CircleAvatar(
              backgroundColor: color.withOpacity(0.12),
              child: Icon(icon, color: color),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: const TextStyle(fontSize: 12, color: Colors.black54),
                  ),
                ],
              ),
            ),
            const Icon(
              Icons.arrow_forward_ios,
              size: 15,
              color: Colors.black45,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetail(String title, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          title,
          style: const TextStyle(color: Colors.black54, fontSize: 14),
        ),
        Flexible(
          child: Text(
            value,
            textAlign: TextAlign.end,
            style: const TextStyle(
              fontWeight: FontWeight.bold,
              fontSize: 14,
            ),
          ),
        ),
      ],
    );
  }
}