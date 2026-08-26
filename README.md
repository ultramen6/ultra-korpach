# ultra-korpach

Экосистема автономного ресерча кода по мотивам [karpathy/autoresearch](https://github.com/karpathy/autoresearch):
тот же цикл **гипотеза → измерение → keep/discard → повтор**, но вместо ГПУ вычисления делают
субагенты с LLM, а «проектом» может быть любой твой репозиторий.

## Состав

| Путь | Что это | Кто трогает |
|---|---|---|
| `autoresearch/` | вендоренный оригинал Карпатого — справочник идей, не запускается | никто |
| `auto-research/` | исходник **боевого** скилла | мета-агент через кандидатов |
| `~\.dsh\skills\auto-research\` | установленная живая версия скилла — её загружают боевые агенты | промоушен по твоей команде |
| `auto-research-meta\` | **мета-ячека**: инструкция, сценарная сетка, телеметрия, журнал уроков | мета-агент |
| `testbed\` | тестовый полигон / бенчмарк №1 | боевые теневые прогоны |

## Как работает боевой запуск (основной ресерч)

Ты вызываешь агента со скиллом `auto-research` и даёшь ТЗ. ТЗ любое:

- «бесконечно полируй весь проект»
- «замерь и подними производительность модуля X до <цель>»
- «охота на баги в подсистеме Y»
- «проверь гипотезу: <идея>»

Всё попадает **внутрь целевого репозитория**, в папку `autoresearch\<тег>\`:

```
<целевой-проект>\autoresearch\<тег>\
  program.md      ← твоё ТЗ, единственный файл, который правишь ты
  tasks\          ← канбан: *.queued / *.claimed-w2 / *.proposed / *.integrated ...
  results.tsv     ← журнал КАЖДОЙ попытки: коммит, скор, статус, описание
  (ветка git autoresearch\<тег> ← удачные эксперименты коммитами сюда)
```

Судьба попыток:

- **удачная** → cherry-pick в ветку + строка `keep` в results.tsv. Код проекта реально улучшается.
- **неудачная** → `git reset --hard`, ветка чистая, но строка `discard` остаётся в журнале.
- **сломавшаяся** → строка `crash`. Тоже опыт.

Ничего не теряется: даже отклонённые попытки живут в журнале и в task-файлах.

**Режимы пула** (поле `mode:` в program.md, выбираешь ты при запуске):

- **простой** — 10 воркеров, волновой ритм: триаж выписывает волну задач,
  воркеры её разгребают, интеграция закрывает волну, открывается следующая.
- **турбо** — 30 воркеров заняты всегда: освободившийся воркер тут же берёт
  следующую задачу, простоев нет; задача с оценкой дольше 3 минут получает
  помощников-субагентов. Цель — максимум позитивных коммитов за круг.

**Поставка:** каждый позитивный (keep) коммит уходит в удалённую ветку
`korpach/<тег>` сразу и сам по себе — без батчей и склейки патчей. Другие
ветки и `--force` не трогаются никогда; упавший пуш не блокирует цикл.

## Как работает мета-запуск (ресерч над скиллом)

Мета-агент получает на руки `auto-research-meta\INSTRUCTION.md`. Он:

1. **читает** боевые папки (`results.tsv`, гит-историю) — только чтение;
2. **выводит телеметрию** к себе: `telemetry\<проект>-<тег>.json` (keeps/час, доля крашей, регрессии);
3. **учится**: `lessons.jsonl` — append-only журнал всех своих решений, чтобы не переоткрывать провалы;
4. **полирует копию скилла**: `runs\<тег>\skill-copy\`;
5. **доказывает**: сетка 19/19 сценариев + парные теневые прогоны на бенчмарке;
6. **ждёт твоего слова**: в живую версию скилла кандидат попадает только по явной команде.

```
ты ──► БОЕВАЯ ячейка ──► целевой проект: коммиты + results.tsv
              │                        │
   замороженный скилл          читает (read-only)
              │                        ▼
   ~\.dsh\skills ◄─ промоушен ◄─ МЕТА-ячейка ◄─┘
                    (по команде)   telemetry · lessons · runs\<тег>
```

## Шпаргалка: что говорить агентам

Боевой:
```
Загрузи скилл auto-research. Проект: <путь>. Программа: <полировка|перформанс|баги|гипотеза>.
Режим: <простой (10 воркеров) | турбо (30 воркеров нон-стоп)>. Бюджет: <N поколений | бесконечно>.
```

Мета:
```
Прочитай {{ULTRA_HOME}}\auto-research-meta\INSTRUCTION.md —
ты мета-ресерчер. Боевые прогоны вот: <пути к проектам или autoresearch-папкам>.
```

Промоушен проверенного кандидата:
```
Кандидат runs\<тег> принят. Обнови установленный скилл.
```

## Adapt it to YOUR setup

Everything is portable — no hardcoded paths:

```bash
git clone https://github.com/<owner>/ultra-korpach.git
cd ultra-korpach
./install.sh            # or: pwsh ./install.ps1
```

The installer auto-detects your harness skills dir (`~/.dsh/skills`,
`~/.claude/skills`, `~/.agents/skills`) or takes an explicit path, and
substitutes `{{ULTRA_HOME}}` with your clone location — so the meta launcher
always points at YOUR folders. Keep the clone anywhere you like; re-run the
installer after moving it.

**Workers root:** all run exhaust (research folders `<tag>-ar`, worker
worktrees `<tag>-wt-N`) goes to ONE place — `ultra-korpach-workers/` next to
the clone by default, or pass your own: `./install.sh "" /d/my-workers`.
Nothing is ever created beside your projects; git branches stay inside them.

Your first benchmark is ready: copy `templates/bench1-testbed/` wherever you
keep benches (`git init` inside), or point `bench/README.md` at your own.

## Community optimization pool

Other setups catch different failures — share yours. Scenario pools live in
`community/<nick>/scenarios.md`; the maintainer mines them like the meta-cell
mines telemetry and promotes good probes upstream **with credit**. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the PR rules (frozen kernel untouchable,
scenarios append-only, evidence beats opinion) and the PR template checklist.

## FAQ

**Мне надо вручную клонировать/копировать что-то перед запуском?**
Нет. Все копии (worktree воркеров, кандидаты мета-агента) создаются автоматически.

**Где смотреть результаты ночью?**
`<проект>\autoresearch\<тег>\results.tsv` — газета на утро. Один столбец статуса
говорит всё: keep / discard / crash.

**Может ли боевой агент испортить основную ветку проекта?**
Нет: все эксперименты в worktrees, интеграционные коммиты идут в ветку
`autoresearch/<тег>` (атомарно и обратимо), наружу пушится только
`korpach/<тег>` — по одному коммиту, сразу после прохождения проверки.

**Мета-агент может сломать мне боевой процесс?**
Замороженное ядро (хард-правила, протокол тестов) ему менять запрещено — такие
кандидаты отбрасываются автоматически. Плюс промоушен только по твоей команде.

**Оба вида можно гонять одновременно?**
Да, они независимы. Мета читает завершённые прогоны; параллельность ей только
на пользу — больше телеметрии.
