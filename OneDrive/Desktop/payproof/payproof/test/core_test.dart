import 'package:flutter_test/flutter_test.dart';
import 'package:payproof/core.dart';

void main() {
  group('parseMessage', () {
    test('reads amount and ID from "UPI Ref No" wording', () {
      final m = PaymentMatcher.parseMessage(
        'Your account has been credited with ₹250. UPI Ref No 123456789012.',
      )!;
      expect(m.amount, 250.0);
      expect(m.transactionId, '123456789012');
      expect(m.isCredit, true);
    });

    test('reads the built-in credit sample', () {
      final m = PaymentMatcher.parseMessage(
        'Your A/c credited with INR 500. UPI Ref: PAY123456',
      )!;
      expect(m.amount, 500.0);
      expect(m.transactionId, 'PAY123456');
      expect(m.isCredit, true);
    });

    test('debit message is not a credit', () {
      final m = PaymentMatcher.parseMessage(
        'Your A/c debited with INR 300. UPI Ref: PAY789012',
      )!;
      expect(m.amount, 300.0);
      expect(m.isCredit, false);
    });

    test('amounts with commas are read in full', () {
      final m = PaymentMatcher.parseMessage(
        '₹1,500 credited. UPI Ref 999999999999.',
      )!;
      expect(m.amount, 1500.0);
    });

    test('decimal amounts are read', () {
      final m = PaymentMatcher.parseMessage(
        'Rs. 99.50 received. Txn ID: AB12CD34EF56',
      )!;
      expect(m.amount, 99.5);
      expect(m.transactionId, 'AB12CD34EF56');
    });

    test('missing ID gives "Not available"', () {
      final m = PaymentMatcher.parseMessage(
        'Your account has been credited with ₹150.',
      )!;
      expect(m.transactionId, 'Not available');
    });

    test('unrelated text returns null', () {
      expect(PaymentMatcher.parseMessage('Hello, your OTP is 482913'), isNull);
    });

    test('credit word without an amount returns null', () {
      expect(PaymentMatcher.parseMessage('Your account was credited.'), isNull);
    });
  });

  group('verifyPayment', () {
    BankMessage credit({double amount = 250, String id = '123456789012'}) =>
        BankMessage(
          message: 'x',
          amount: amount,
          transactionId: id,
          isCredit: true,
        );

    test('exact amount matches', () {
      expect(
        PaymentMatcher.verifyPayment(enteredAmount: 250, bankMessage: credit()),
        true,
      );
    });

    test('wrong amount does not match', () {
      expect(
        PaymentMatcher.verifyPayment(enteredAmount: 700, bankMessage: credit()),
        false,
      );
    });

    test('debit never matches', () {
      final debit = BankMessage(
        message: 'x',
        amount: 250,
        transactionId: 'A1B2C3D4',
        isCredit: false,
      );
      expect(
        PaymentMatcher.verifyPayment(enteredAmount: 250, bankMessage: debit),
        false,
      );
    });

    test('matching ID passes, ignoring case', () {
      final m = credit(id: 'PAY123456');
      expect(
        PaymentMatcher.verifyPayment(
          enteredAmount: 250,
          bankMessage: m,
          enteredTransactionId: 'pay123456',
        ),
        true,
      );
    });

    test('wrong ID fails even when the amount matches', () {
      expect(
        PaymentMatcher.verifyPayment(
          enteredAmount: 250,
          bankMessage: credit(),
          enteredTransactionId: '222222222222',
        ),
        false,
      );
    });

    test('empty ID matches on amount alone', () {
      expect(
        PaymentMatcher.verifyPayment(
          enteredAmount: 250,
          bankMessage: credit(),
          enteredTransactionId: '  ',
        ),
        true,
      );
    });

    test('decimal amount matches', () {
      expect(
        PaymentMatcher.verifyPayment(
          enteredAmount: 99.5,
          bankMessage: credit(amount: 99.50),
        ),
        true,
      );
    });
  });
}