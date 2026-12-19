# Sales · Звідки взялися мінус дев’ять євро

[Книга з активними посиланнями](https://github.com/resonance-null-backend/audits/blob/main/sales/2026-12-19/booklets/sales-uk.pdf?raw=1) · [English](README.md) · [Початковий код](https://github.com/chantelle-lingerie/sales/tree/5b6f317d85b07283de7091f2412f5c4435942198) · [Приклад із двох операцій](proof/example.cjs)

За акцією з прикладу авторів виставляємо рахунок за три одиниці B і повертаємо їх. Обидва документи на 21 €, а в рядку повернення стоїть 30 €. Залишок за B стає −9 €. Тест використовує вигадані замовлення. Даних про реальні втрати клієнтів немає.

Чотири незалежні пропозиції охоплюють 20 випадків у восьми групах. У таблиці наведено результат запуску й запропоноване значення. Від’ємні рядки, округлення, розподіл надбавки між подарунками, повторні корекції й вибір партії залежать від рішення авторів.

| № | Випадок | Було → пропозиція | PR Sales | Тест |
|---|---|---|---|---|
| 01 | Повне повернення B після акції | `[21, 30, -9]` → `[21, 21, 0]` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#1](https://github.com/resonance-null-backend/sales-review/pull/1) |
| 02 | Повернення A після скасування | `-4` → `0` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#2](https://github.com/resonance-null-backend/sales-review/pull/2) |
| 03 | Часткове скасування A після вилучення B | `-3` → `2.33` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#3](https://github.com/resonance-null-backend/sales-review/pull/3) |
| 04 | Повернення збільшує залишок A | `8` → `0` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#4](https://github.com/resonance-null-backend/sales-review/pull/4) |
| 05 | Рахунок після повернення дає від’ємний рядок | `-3` → `1` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#5](https://github.com/resonance-null-backend/sales-review/pull/5) |
| 06 | Доставку включено в рахунок за товар | `13` → `10` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#6](https://github.com/resonance-null-backend/sales-review/pull/6) |
| 07 | Окремий рахунок за доставку | `0` → `3` | [#33](https://github.com/chantelle-lingerie/sales/pull/33) | [#7](https://github.com/resonance-null-backend/sales-review/pull/7) |
| 08 | Повернення вартості доставки | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#8](https://github.com/resonance-null-backend/sales-review/pull/8) |
| 09 | Скасування доставки | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#9](https://github.com/resonance-null-backend/sales-review/pull/9) |
| 10 | Платна доставка подарунка | `NaN` → `3` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#10](https://github.com/resonance-null-backend/sales-review/pull/10) |
| 11 | Дорожча половина від 1,13 € | `0.56` → `0.57` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#11](https://github.com/resonance-null-backend/sales-review/pull/11) |
| 12 | Дешевша половина від 1,09 € | `0.55` → `0.54` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#12](https://github.com/resonance-null-backend/sales-review/pull/12) |
| 13 | Вплив доставки на округлення товару | `[0.51, 1.5]` → `[0.51, 1.51]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#13](https://github.com/resonance-null-backend/sales-review/pull/13) |
| 14 | Порядок половин від 1,13 € | `[0.56, 0.57]` → `[0.57, 0.56]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#14](https://github.com/resonance-null-backend/sales-review/pull/14) |
| 15 | Знижка 9 центів на однакові рядки | `[1.96, 1.95]` → `[1.95, 1.96]` | [#34](https://github.com/chantelle-lingerie/sales/pull/34) | [#15](https://github.com/resonance-null-backend/sales-review/pull/15) |
| 16 | Надбавка поруч із подарунком | `[NaN, NaN]` → `[0, 11]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#16](https://github.com/resonance-null-backend/sales-review/pull/16) |
| 17 | Надбавка до безкоштовних позицій | `[NaN, NaN]` → `[1, 3]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#17](https://github.com/resonance-null-backend/sales-review/pull/17) |
| 18 | Зворотна корекція після надбавки | `[5.83, 9.17]` → `[5, 10]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#18](https://github.com/resonance-null-backend/sales-review/pull/18) |
| 19 | Корекція після надмірної знижки | `[-0.29, 0.29]` → `[0, 0]` | [#35](https://github.com/chantelle-lingerie/sales/pull/35) | [#19](https://github.com/resonance-null-backend/sales-review/pull/19) |
| 20 | Вибір найближчих за сумою одиниць | `[3]` → `[4]` | [#36](https://github.com/chantelle-lingerie/sales/pull/36) | [#20](https://github.com/resonance-null-backend/sales-review/pull/20) |

## Як повторити

[Інструкція](proof/README.md) · [Було](proof/evidence/before/cases.json) · [З патчем](proof/evidence/after/cases.json) · [Lean](proof/Ledger.lean) · [SAT](proof/schedules.py)

У каталозі `proof` збережено первинний пакет локальної перевірки до подання PR. Код бібліотеки після чотирьох правок збігається з результатом застосування спільного патча. Для окремого рев’ю тести розкладено на чотири файли. Зберіть Sales за інструкцією і виконайте з цього каталогу

```sh
node proof/example.cjs /path/to/sales
node proof/ledger.spec.js /path/to/sales fail
```

Lean перевіряє модель цілих чисел та експортовані результати. SAT охоплює скінченну множину описаних сценаріїв. Повної формальної перевірки TypeScript немає. Актуальний статус видно у відповідному PR.

Resonance Null Ø · За участю OpenAI Codex · [Ліцензія](LICENSE)
