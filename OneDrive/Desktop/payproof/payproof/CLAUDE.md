# PayProof: project handoff

## What this is
Hackathon prototype (solo student, round two is judged on a working prototype). PayProof is a Flutter app that
lets a small shopkeeper verify a customer's UPI payment against the bank's SMS, instead of trusting a payment
screenshot. Pitch line: "Trust the bank, not the screenshot."

## Decisions already made
- Runs in **Chrome (Flutter web)** with **simulated bank SMS**. No personal phone and no real SMS access.
- Be open in demos that the SMS feed is simulated. Reading real SMS is the Android production step
  (idea: `another_telephony` package, tested on an emulator or a spare phone, never a personal phone).
- Keep the UI as it is (green theme, rounded cards). Do not redesign unless asked.
- Windows + VS Code. Run with a fixed port so browser storage persists:
  `flutter run -d chrome --web-port=5000`
- Packages: `flutter_tts`, `shared_preferences`.

## Layout (lib/)
- `main.dart`: HomeScreen (dashboard stats), StatCard, PaymentHistoryScreen (filters: All, Received, Not Found, Already Used)
- `core.dart`: `BankMessage`, `PaymentMatcher.parseMessage` (amount + transaction ID regex), `PaymentMatcher.verifyPayment`
- `screens/bank_messages.dart`: type or pick a sample SMS, Analyze (auto-saves), Extracted Details, Saved Messages list (Used/Unused/Debit tags), Clear all
- `screens/check_payment.dart`: enter amount + optional transaction ID, Verify, result dialog + voice
- `services/payment_storage.dart`: `shared_preferences` storage (keys: `payment_history`, `bank_messages`, `used_messages`)

## How verification works
- A saved credit message matches when the amount is equal and, if a transaction ID was entered, the IDs are equal.
- Each saved message has a key `'${message['date']}|${message['message']}'`. After a successful match the key is stored in `used_messages`.
- Outcomes (stored as the history `status`): `Received` (green), `Already Used` (orange, same payment shown again),
  `Not Found` (red, dialog title says "Not Found Yet"). Dashboard "Failed Checks" counts Not Found + Already Used.
- Debit messages never match.

## Status
Done and tested by hand: parsing (including "UPI Ref No 123456789012" and amounts with commas like 1,500), matching,
Already Used logic, history with filters, saved messages list, voice announcement (en-IN).
Not done: screenshot OCR, real SMS reading, automated tests.
`test/widget_test.dart` is the default Flutter counter test and should be deleted or replaced.

## Open tasks (in order)
1. Run `flutter analyze` and `flutter test`, fix any errors.
2. Add unit tests for `PaymentMatcher.parseMessage` and `verifyPayment` (cases: credit, debit ignored, ID with "No", comma amounts, wrong amount, wrong ID, decimals like 99.50).
3. Run 15 to 20 manual test cases and record results and timing for the hackathon deck.
4. Record a 60 to 90 second demo video. Take screenshots.
5. Optional: OCR of the payment screenshot, then an Android SMS-listener version.

## Conventions
- Explain changes in plain language; the developer is a student learning Flutter.
- Prefer small edits to existing files over rewrites. Show full corrected files only when asked.
- Do not read or add real bank messages or personal data to the project.