# Cult of the Sphere — Canonical i18n Glossary (`pt-BR` → `en`)

This glossary defines the official Portuguese (`pt-BR`) to English (`en`) terminology and style conventions for *Cult of the Sphere*. All UI strings, domain configurations, tooltips, boss encounters, tutorials, and narrative prose in `en` must follow these mappings consistently.

## Style & Tone Guidelines

- **Tone**: Sober, restrained Renaissance Hermetic & alchemical treatise tone — solemn and atmospheric without modern slang or melodramatic excess.
- **UI Labels**: Concise and scannable; preserve the spatial compactness of cards, badges, and buttons (`<= 120%` of PT-BR width where possible).
- **Title & Brand**: Keep **Cult of the Sphere** untranslated in all locales.
- **Capitalization**:
  - Title Case for card titles, Seal names, Relic names, Avatar stages, Guardians, and Hermetic Tree nodes (e.g., `Altar of the Sphere`, `Neophyte Avatar`, `Guardians' Curse`).
  - Sentence case for descriptions, lore, tooltips, and status hints.
- **Numbers & Dates**:
  - `pt-BR`: Decimal comma (`,`), period thousands separator (`.`), dates as `DD/MM/YYYY`.
  - `en`: Decimal dot (`.`), comma thousands separator (`,`), dates as `Mon DD, YYYY` (UTC).
- **Shortcuts & Formulas**:
  - Keep physical key labels (`Space`, `Z`, `X`, `M`, `I`, `U`, `Caps Lock`, `1`–`6`, `.`) clear and idiomatic.
  - Keep mathematical notation consistent (`×`, `÷`, `⌊…⌋`, `√`, `log10`, `log2`), translating only variable/currency labels (`Faith`, `Faithful`, `Fervor`, `Fragments`, `Gnosis`, `level`, `peak`).

---

## 1. Resources

| Portuguese (`pt-BR`) | English (`en`) | Notes |
| --- | --- | --- |
| `Fé` | `Faith` | Primary currency |
| `Fiéis` | `Faithful` | Collective noun for followers |
| `Fiel Devoto` / `Fiel` | `Devotee` / `Faithful` | `Devotee` for the individual unit; `Faithful` for plural/panel label |
| `Fervor` | `Fervor` | Sacred fire currency |
| `Fragmentos` | `Fragments` | Alchemical remains of fallen gods |
| `Gnose` | `Gnosis` | Permanent prestige currency |

---

## 2. Systems, Panels & Cards

| Portuguese (`pt-BR`) | English (`en`) | Notes |
| --- | --- | --- |
| `A Esfera` | `The Sphere` | Central playable entity |
| `Altar da Esfera` | `Altar of the Sphere` | Central card |
| `Relicário da Esfera` | `Reliquary of the Sphere` | Eyebrow heading on the central card |
| `Pátio dos Fiéis` | `Court of the Faithful` | Followers card |
| `Converter Máximo` | `Convert Max` | Bulk devotee conversion |
| `Desbloqueios` | `Unlocks` | Seals panel title |
| `Selos Sagrados` | `Sacred Seals` | Progression unlock thresholds |
| `Encarnação Sagrada` | `Sacred Incarnation` | Avatar progression card |
| `Altar da Encarnação` | `Altar of Incarnation` | Clickable altar inside Sacred Incarnation |
| `Fervor Sagrado` | `Sacred Fervor` | Fervor card title |
| `Ritos de Fervor` | `Rites of Fervor` | Fervor upgrade system |
| `Relíquias Divinas` | `Divine Relics` | Relics card title |
| `Transmutação` | `Transmutation` | Faith-to-Fragments conversion |
| `Câmara da Gnose` | `Chamber of Gnosis` | Prestige card title |
| `Árvore Hermética` | `Hermetic Tree` | Gnosis upgrade tree |
| `Ascensão Gnóstica` | `Gnostic Ascension` | Prestige reset action |
| `Opus Magnum` | `Opus Magnum` | Keep Latin phrase unchanged |

---

## 3. Avatars (Incarnation Stages)

| Portuguese (`pt-BR`) | English (`en`) | Stage |
| --- | --- | --- |
| `Avatar Neófito` | `Neophyte Avatar` | Stage 1 |
| `Avatar Consagrado` | `Consecrated Avatar` | Stage 2 |
| `Avatar Ancestral` | `Ancestral Avatar` | Stage 3 |
| `Avatar do Eclipse` | `Eclipse Avatar` | Stage 4 |
| `Avatar Solar` | `Solar Avatar` | Stage 5 |

---

## 4. Combat, Guardians & Mechanics

| Portuguese (`pt-BR`) | English (`en`) | Notes |
| --- | --- | --- |
| `Pedido de Milagre` | `Miracle Plea` | Active event from a Faithful in the Court |
| `Bênção 2× Fé` | `2× Faith Blessing` | Temporary 2× Faith/s buff on the Altar of Incarnation |
| `Vigília Perpétua` | `Perpetual Vigil` | Permanent Blessing Gnosis node |
| `Guardiões` | `Guardians` | Bosses sealing Hermetic Tree tiers |
| `Prontidão` | `Readiness` | Combat preparedness percentage |
| `Maldição dos Guardiões` | `Guardians' Curse` | Defeat debuff stack (`1/5`–`5/5`) |
| `Aparar` | `Parry` | Defensive timing action in duels |
| `Fenda` | `Rift` | Dimensional/combat breach mechanic |
| `Integridade do Altar` | `Altar Integrity` | Player/altar health in duels |
| `Pico do ciclo` | `Cycle Peak` | Highest Fervor/Fragments balance reached in the current ascension |
| `Ressonância dos nós` | `Node Resonance` | Permanent node-count synergy |
| `Relembrar Duelo` | `Relive Duel` | Rematch button for defeated Guardians |
| `O Demiurgo` | `The Demiurge` | Final encounter boss |
| `Automações Gnósticas` | `Gnostic Automations` | Permanent automation nodes |
| `Automação dos Selos` | `Seal Automation` | Automatic seal opening |
| `Culto e Ruptura Autônomos` | `Autonomous Cult & Rupture` | Tier 1 Gnosis node (`gn_automation`) |
| `Memória Hermética` | `Hermetic Memory` | Tier 1 Gnosis node (`gn_memoria_selos`) |
| `Cripta Eterna` | `Eternal Crypt` | Tier 2 Gnosis node (`gn_keep_relics`) |
| `Olho do Infinito` | `Eye of Infinity` | Tier 4 Gnosis node (`gn_omniscience`) |
| `Auto-Transmutação` | `Auto-Transmutation` | Passive Fragments generation unlocked by Eye of Infinity |
