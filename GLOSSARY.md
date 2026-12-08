# Giwa Design System

Ubiquitous domain language for **Giwa**, the opinionated product design system layered on top of the **Foundation**.

## Language

**Foundation**:
The low-level design system package that owns primitive UI behavior, accessibility mechanics, overlay positioning, and contract tokens.
_Avoid_: Base library, core package, UI kit

**Giwa**:
The opinionated design system layered on top of the **Foundation**, providing product defaults, **Layout Roles**, **Type Roles**, **Components**, **Patterns**, and enforcement tooling.
_Avoid_: Jibung, wrapper library, theme pack

**Token Layer**:
A tier of semantic, appearance, density, motion, or contract design tokens built and contrast-verified on top of the **Foundation**.
_Avoid_: CSS variables, stylesheet theme, design palette

**Layout Role**:
A semantic spacing token defined in **Giwa**'s **Token Layer** that maps product page geometry onto **Foundation** spacing scales.
_Avoid_: Layout alias, spacing helper, magic number

**Type Role**:
A semantic typographic scale token and role pairing defined in **Giwa**'s **Token Layer** for consistent page headings and metadata.
_Avoid_: Font helper, heading variant

**Component**:
A UI unit in **Giwa** that composes **Foundation** parts with fixed product defaults, strict options, and localized copy without re-implementing primitive behavior.
_Avoid_: Primitive, widget, copy-pasted recipe

**Pattern**:
A recurring product UI problem and its complete specification—anatomy, **Component** mapping, bilingual microcopy, accessibility behavior, responsiveness, and enforceable rules.
_Avoid_: Page template, screen recipe, layout guide

**Manifest**:
The machine-readable catalog describing every **Giwa** **Component**, **Pattern**, slot, accessibility contract, and lint rule for AI agents and automated lookup.
_Avoid_: Metadata dump, component index

**Rule Core**:
The linter-agnostic diagnostic engine that evaluates source files and emits **Giwa** rule violations, fix-naming messages, and deterministic edits independent of any host linter.
_Avoid_: ESLint plugin, Oxlint rule, style checker

**Linter Adapter**:
A thin integration layer that translates **Rule Core** diagnostics and fixes into a host linter while explicitly declaring any unsupported rules.
_Avoid_: Custom linter, rule fork

**Fixture Suite**:
The shared corpus of failing, passing, and autofixed source samples used to verify exact diagnostic parity across the **Rule Core** and every **Linter Adapter**.
_Avoid_: Snapshot suite, unit mocks

**Published-Only Rule**:
The governance constraint requiring **Giwa** agents to consult only the **Foundation**'s published package, public docs, and documentation server—never its source repository.
_Avoid_: Source restriction, sandbox rule

**Todae-Fitness Log**:
A structured record capturing friction events encountered while building **Giwa** against published **Foundation** surfaces.
_Avoid_: Bug report, dev diary, friction notes

**Outside Consumer**:
An independent product application that installs **Giwa** as an external package without access to **Giwa** repository internals.
_Avoid_: Monorepo app, demo playground

**Agent-Readiness Eval**:
The pre-registered, frozen-judge benchmark in an **Outside Consumer** comparing agent correctness, lint compliance, accessibility, and efficiency across raw **Foundation**, undocumented **Giwa**, and full **Giwa**.
_Avoid_: Vibe check, benchmark prompt
