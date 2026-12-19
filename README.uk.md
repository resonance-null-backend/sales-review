# Sales · Звідки взялися мінус дев’ять євро

[English](README.md) · [Початковий код](https://github.com/chantelle-lingerie/sales/tree/5b6f317d85b07283de7091f2412f5c4435942198) · [Приклад із двох операцій](proof/example.cjs)

За акцією з прикладу авторів виставляємо рахунок за три одиниці B і повертаємо їх. Обидва документи на 21 €, а в рядку повернення стоїть 30 €. Залишок за B стає −9 €. Тест використовує вигадані замовлення. Даних про реальні втрати клієнтів немає.

Чотири незалежні пропозиції охоплюють 20 випадків у восьми групах. У таблиці наведено результат запуску й запропоноване значення. Від’ємні рядки, округлення, розподіл надбавки між подарунками, повторні корекції й вибір партії залежать від рішення авторів.

[order-balances #33](https://github.com/chantelle-lingerie/sales/pull/33) · [proportional-cents #34](https://github.com/chantelle-lingerie/sales/pull/34) · [forced-adjustments #35](https://github.com/chantelle-lingerie/sales/pull/35) · [deferred-lots #36](https://github.com/chantelle-lingerie/sales/pull/36)

## Як повторити

[Інструкція](proof/README.md) · [Було](proof/evidence/before/cases.json) · [З патчем](proof/evidence/after/cases.json) · [Lean](proof/Ledger.lean) · [SAT](proof/schedules.py)

У каталозі `proof` збережено первинний пакет локальної перевірки до подання PR. Код бібліотеки після чотирьох правок збігається з результатом застосування спільного патча. Для окремого рев’ю тести розкладено на чотири файли. Зберіть Sales за інструкцією і виконайте з цього каталогу

```sh
node proof/example.cjs /path/to/sales
node proof/ledger.spec.js /path/to/sales fail
```

Lean перевіряє модель цілих чисел та експортовані результати. SAT охоплює скінченну множину описаних сценаріїв. Повної формальної перевірки TypeScript немає. Актуальний статус видно у відповідному PR.

Resonance Null Ø · За участю OpenAI Codex · [Ліцензія](LICENSE)
