# Indonesian and English

New profiles use id-ID. Home and Settings share Language.astro. Both controls update document.documentElement.lang and the interface immediately. The brand stays “seduh kopi.” and the tagline stays “Every brew tells a story.” with English language markup.

The Indonesian dictionary in src/game/locale.ts defines Key. English must satisfy Record<Key, string>. Add both translations together. Use t.key in Alpine bindings, including alt text, dialog descriptions, status messages and accessible names. Template expressions are evaluated at runtime, so check both languages in a browser. Keep recipe numbers in the domain. The controller caches an Intl.NumberFormat for measured grams.

Preferences use localStorage key seduh-kopi.settings.v1 with locale, reduced and quality. Missing, malformed and unsupported fields fall back to id-ID, false and auto. Read errors leave the screen usable. A localized status reports failed writes. Progress reset preserves these preferences.

Phase 3 adds translated prompts for setup, stage cues, pause, tutorial, penalties, records, reset and failed-save retry. Pure feedback functions return dictionary keys. Format weights, ratios and averages with one decimal in the selected locale. Format dates using the local calendar and keep the digital timer in minutes:seconds. See [tutorial preferences](TUTORIAL_SPEC.md).

Verify by switching languages twice, reloading offline and checking the document language, decimal separator, stage prompts, coin label, confirmations and errors. Native browser prompts follow the host language.

## Customers

[Dialogue](../src/game/dialogue.ts) requires both locales and all six stable IDs. Each tuple contains introduction, request, positive, neutral and negative lines. Keep proper names unchanged. Use the existing typed messages for actions, difficulty, feedback, missing checks, empty history and abandonment. Reuse localized recipe units, decimal formatting and storage errors. The portrait's accessible label is the customer's name. Dialogue is text outside the canvas.

## Market and recovery

Both locale dictionaries cover product descriptions, locks, dose warnings, purchase confirmations, history, errors and recovery. Product IDs double as typed description keys. Proper names retain their spelling. Amounts use the selected locale. Images repeat adjacent text and have empty alt attributes. Purchase button labels include the product and price.
