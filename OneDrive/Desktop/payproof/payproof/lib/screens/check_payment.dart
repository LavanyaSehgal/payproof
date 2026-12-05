import 'package:flutter/material.dart';
import 'package:flutter_tts/flutter_tts.dart';

import '../services/payment_storage.dart';
import '../core.dart';

const Color appGreen = Color(0xFF176B57);
const Color pageBackground = Color(0xFFF4F8F6);

class CheckPaymentScreen extends StatefulWidget {
  const CheckPaymentScreen({super.key});

  @override
  State<CheckPaymentScreen> createState() => _CheckPaymentScreenState();
}

class _CheckPaymentScreenState extends State<CheckPaymentScreen> {
  final TextEditingController amountController = TextEditingController();
  final TextEditingController transactionController = TextEditingController();
  final FlutterTts flutterTts = FlutterTts();

  bool isVerifying = false;

  // VOICE ANNOUNCEMENT: Hindi if the device has a Hindi voice, otherwise English.
  Future<void> speakResult(String english, String hindi) async {
    await flutterTts.setSpeechRate(0.9);

    if (await _hasHindiVoice()) {
      await flutterTts.setLanguage('hi-IN');
      await flutterTts.speak(hindi);
    } else {
      await flutterTts.setLanguage('en-IN');
      await flutterTts.speak(english);
    }
  }

  Future<bool> _hasHindiVoice() async {
    try {
      final langs = await flutterTts.getLanguages;
      return (langs as List).any(
        (l) => l.toString().toLowerCase().replaceAll('_', '-').startsWith('hi'),
      );
    } catch (_) {
      return false;
    }
  }

  @override
  void dispose() {
    amountController.dispose();
    transactionController.dispose();
    flutterTts.stop();
    super.dispose();
  }

  InputDecoration fieldDecoration({
    required String hint,
    Widget? prefixIcon,
    String? prefixText,
  }) {
    OutlineInputBorder border(Color c, double w) => OutlineInputBorder(
          borderRadius: BorderRadius.circular(15),
          borderSide: BorderSide(color: c, width: w),
        );
    return InputDecoration(
      hintText: hint,
      prefixIcon: prefixIcon,
      prefixText: prefixText,
      filled: true,
      fillColor: Colors.white,
      contentPadding:
          const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
      border: border(Colors.grey.shade300, 1),
      enabledBorder: border(Colors.grey.shade300, 1),
      focusedBorder: border(appGreen, 1.8),
    );
  }

  void showMessage(String text) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(text)),
    );
  }

  // VERIFY PAYMENT USING SAVED BANK MESSAGES
  Future<void> verifyPayment() async {
    if (isVerifying) return;

    final String amount = amountController.text.trim();
    final String transactionId = transactionController.text.trim();

    if (amount.isEmpty) {
      showMessage('Please enter the payment amount');
      return;
    }

    final double? enteredAmount = double.tryParse(amount);
    if (enteredAmount == null || enteredAmount <= 0) {
      showMessage('Please enter a valid amount');
      return;
    }

    setState(() {
      isVerifying = true;
    });

    try {
      final messages = await PaymentStorage.getBankMessages();
      final usedKeys = await PaymentStorage.getUsedKeys();

      bool paymentFound = false;
      bool alreadyUsed = false;
      String matchedBankMessage = '';
      String? matchedKey;

      for (final message in messages) {
        final originalMessage = message['message'].toString();

        final parsed = PaymentMatcher.parseMessage(originalMessage);
        if (parsed == null) continue;

        final bool matched = PaymentMatcher.verifyPayment(
          enteredAmount: enteredAmount,
          bankMessage: parsed,
          enteredTransactionId:
              transactionId.isEmpty ? null : transactionId,
        );

        if (matched) {
          final key = '${message['date']}|$originalMessage';

          if (usedKeys.contains(key)) {
            // Match exists but was already used; keep looking for a fresh one.
            alreadyUsed = true;
            matchedBankMessage = originalMessage;
            continue;
          }

          paymentFound = true;
          alreadyUsed = false;
          matchedKey = key;
          matchedBankMessage = originalMessage;
          break;
        }
      }

      if (paymentFound && matchedKey != null) {
        await PaymentStorage.markMessageUsed(matchedKey);
      }

      final String status = paymentFound
          ? 'Received'
          : alreadyUsed
              ? 'Already Used'
              : 'Not Found';

      await PaymentStorage.savePayment(
        amount: amount,
        transactionId: transactionId.isEmpty ? 'Not provided' : transactionId,
        status: status,
        bankMessage: matchedBankMessage,
      );

      if (!mounted) return;

      setState(() {
        isVerifying = false;
      });

      final MaterialColor color = paymentFound
          ? Colors.green
          : alreadyUsed
              ? Colors.orange
              : Colors.red;
      final IconData icon = paymentFound
          ? Icons.check_circle
          : alreadyUsed
              ? Icons.warning_amber_rounded
              : Icons.cancel;
      final String title = paymentFound
          ? 'Payment Received!'
          : alreadyUsed
              ? 'Already Used'
              : 'Not Found Yet';
      final String titleHi = paymentFound
          ? 'पेमेंट मिल गया'
          : alreadyUsed
              ? 'पहले ही इस्तेमाल हो चुका'
              : 'अभी नहीं मिला';
      final String body = paymentFound
          ? 'A matching simulated bank message for ₹$amount was found.'
          : alreadyUsed
              ? 'This payment was already used for an earlier check. It may be a reused screenshot.'
              : 'No matching payment yet. Bank messages can be delayed, so wait a minute and check again before handing over goods.';
      final String voiceEn = paymentFound
          ? 'Payment received successfully'
          : alreadyUsed
              ? 'Warning. This payment was already used'
              : 'Payment not received yet';

      final String voiceHi = paymentFound
          ? 'पेमेंट मिल गया है'
          : alreadyUsed
              ? 'चेतावनी। यह पेमेंट पहले ही इस्तेमाल हो चुका है'
              : 'पेमेंट अभी नहीं मिला है';

      await speakResult(voiceEn, voiceHi);

      if (!mounted) return;

      showDialog(
        context: context,
        builder: (dialogContext) => AlertDialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          contentPadding: const EdgeInsets.fromLTRB(24, 28, 24, 12),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: color.shade50,
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: color, size: 55),
              ),
              const SizedBox(height: 20),
              Text(
                '$title\n$titleHi',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 21,
                  fontWeight: FontWeight.bold,
                  color: color.shade700,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                body,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 14,
                  color: Colors.black54,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 18),
              const Text(
                'This result is based on simulated bank messages.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 11, color: Colors.grey),
              ),
            ],
          ),
          actions: [
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: appGreen,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                onPressed: () => Navigator.pop(dialogContext),
                child: const Text(
                  'Done',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ],
        ),
      );
    } catch (e) {
      if (!mounted) return;

      setState(() {
        isVerifying = false;
      });

      showMessage('Something went wrong. Please try again.');
    }
  }

  Widget label(String text) => Text(
        text,
        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
      );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: pageBackground,
      appBar: AppBar(
        title: const Text(
          'Check Payment',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        backgroundColor: appGreen,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 10),

            // INTRODUCTION CARD
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF176B57), Color(0xFF104D40)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(22),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(Icons.verified_user, color: Colors.white, size: 38),
                  SizedBox(height: 17),
                  Text(
                    'Verify Incoming Payment',
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'Enter the payment details below to check '
                    'whether a matching bank message exists.',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 14,
                      height: 1.5,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 28),

            const Text(
              'Payment Details',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1C2925),
              ),
            ),

            const SizedBox(height: 20),

            label('Payment Amount'),
            const SizedBox(height: 10),
            TextField(
              controller: amountController,
              keyboardType:
                  const TextInputType.numberWithOptions(decimal: true),
              decoration: fieldDecoration(
                hint: 'Enter payment amount',
                prefixText: '₹ ',
                prefixIcon:
                    const Icon(Icons.currency_rupee, color: appGreen),
              ),
            ),

            const SizedBox(height: 22),

            label('Transaction ID (Optional)'),
            const SizedBox(height: 10),
            TextField(
              controller: transactionController,
              textCapitalization: TextCapitalization.characters,
              decoration: fieldDecoration(
                hint: 'Enter transaction ID',
                prefixIcon: const Icon(Icons.receipt_long, color: appGreen),
              ),
            ),

            const SizedBox(height: 30),

            SizedBox(
              width: double.infinity,
              height: 58,
              child: ElevatedButton.icon(
                onPressed: isVerifying ? null : verifyPayment,
                icon: isVerifying
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Icon(Icons.verified_outlined),
                label: Text(
                  isVerifying ? 'Checking...' : 'Verify Payment',
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: appGreen,
                  foregroundColor: Colors.white,
                  disabledBackgroundColor: Colors.grey,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(15),
                  ),
                ),
              ),
            ),

            const SizedBox(height: 25),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF5E5),
                borderRadius: BorderRadius.circular(15),
                border: Border.all(color: Colors.orange.shade100),
              ),
              child: const Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(Icons.info_outline, color: Colors.orange, size: 24),
                  SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'This prototype checks simulated bank messages. '
                      'Always confirm payments through a trusted '
                      'bank or payment-provider record before '
                      'handing over goods.',
                      style: TextStyle(
                        fontSize: 13,
                        height: 1.5,
                        color: Color(0xFF76521B),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }
}