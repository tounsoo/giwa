# Giwa Design System

Ubiquitous domain language for `@tounsoo/giwa`, the opinionated product design system built on top of `@tounsoo/todae`.

## Language

**Foundation**:
The low-level design system package (`@tounsoo/todae`) that owns primitive UI behavior, accessibility mechanics, overlay positioning, and contract tokens.
_Avoid_: Base library, core package, UI kit

**Giwa**:
The opinionated design-system package (`@tounsoo/giwa`) layered on top of the **Foundation**, providing product defaults, **Layout Roles**, composed **Components**, **Patterns**, and enforcement tooling.
_Avoid_: Jibung, wrapper library, theme pack

**Token Layer**:
A DTCG 2025.10 token resolution tier (`core`, `appearance`, `density`, `motion`, `contract`) built and APCA-verified through `todae-tokens`.
_Avoid_: CSS variables, stylesheet theme, design palette

**Layout Role**:
A semantic spacing or typography token defined in Giwa's **Token Layer** (such as `tight`, `inline`, `group`, `kicker`, `card`, `section`, `page`) that maps page geometry onto **Foundation** scales.
_Avoid_: Layout alias, spacing helper, magic number

**Component**:
A React export in **Giwa** that composes **Foundation** parts with fixed product defaults, closed prop unions, and localized labels without re-implementing primitive behavior.
_Avoid_: Primitive, widget, copy-pasted recipe

**Pattern**:
A recurring product UI problem and its complete specification—anatomy, **Component** mapping, bilingual microcopy, accessibility behavior, responsiveness, and enforceable rules.
_Avoid_: Page template, screen recipe, layout guide

**Manifest**:
The machine-readable catalog (`manifest.json`) describing every **Giwa** **Component**, **Pattern**, slot, accessibility contract, and lint rule for AI agents and CLI lookup.
_Avoid_: Metadata dump, component index

**Rule Core**:
The linter-agnostic diagnostic engine that parses source files and emits **Giwa** rule violations, fix-naming messages, and deterministic edits independent of any host linter.
_Avoid_: ESLint plugin, Oxlint rule, style checker

**Linter Adapter**:
A thin integration layer that translates **Rule Core** diagnostics and fixes into a specific host linter (`Oxlint`, `ESLint`, `Biome`) while explicitly declaring any unsupported rules.
_Avoid_: Custom linter, rule fork

**Fixture Suite**:
The shared corpus of failing, passing, and autofixed source samples used to verify exact diagnostic parity across the **Rule Core** and every **Linter Adapter**.
_Avoid_: Snapshot suite, unit mocks

**Published-Only Rule**:
The governance constraint requiring **Giwa** agents to consult only the installed npm tarball, public docs, and MCP of the **Foundation**, never its GitHub source code.
_Avoid_: Source restriction, sandbox rule

**Todae-Fitness Log**:
A structured record capturing friction events (including `needed-source` events) encountered while building **Giwa** against published **Foundation** surfaces.
_Avoid_: Bug report, dev diary, friction notes

**Outside Consumer**:
An independent application (`tounsoo/giwa-test-app` or `sermon-translator`) that installs **Giwa** as an external package without access to **Giwa** repository internals.
_Avoid_: Monorepo app, demo playground

**Agent-Readiness Eval**:
The pre-registered, frozen-judge benchmark in an **Outside Consumer** comparing agent correctness, lint compliance, accessibility, and cost across raw **Foundation**, undocumented **Giwa**, and full **Giwa**.
_Avoid_: Vibe check, benchmark prompt
