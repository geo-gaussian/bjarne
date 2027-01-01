# 📐 Bjarne Module Scope

Bjarne is a geo-gaussian capability module for code quality, maintainability and engineering practice. It is named after Bjarne Stroustrup, the creator of C++. This document records the agreed initial scope from SDD-023 before implementation begins.

The module is guided by the principle that code should be able to be read and enhanced by a developer other than its original author (Dave Thomas, 2009). Deterministic checks identify measurable hotspots, while Bjarne's skills teach the judgement needed to leave code understandable to another developer.

## 🎯 Purpose and status

Bjarne will provide deterministic code-quality review, stable rule reporting and professor-style agent skills for consumer repositories. It complements the other modules:

- Panini owns spelling, orthography and language correctness.
- Joyce owns prose composition and document style.
- The future security module owns sensitive-information and security auditing.
- Gutenberg owns document rendering.
- `sdd-template` and `.github` own SDD process, policy and repository automation.

Bjarne is currently in the `seed` profile. Implementation begins after this scope is accepted; the first public release will be `v0.1.0`.

## 🧭 Responsibility boundaries

### ✅ Bjarne owns

- Code structure and maintainability checks, including function complexity, function length, NLOC, parameter count, token count and duplicate-code detection through its analyzer adapter.
- Language-neutral structural rules such as flagging multiline inlined programs and scripts, enforcing standalone files for programs and scripts, and configurable file-size budgets.
- Stable Bjarne rule identifiers, severity policy, configuration parsing, baselines, deterministic report ordering and machine-readable output.
- Adapter orchestration and normalisation of native analyzer output into Bjarne findings.
- Professor-style engineering skills covering clear responsibility and scope, design patterns, native language capabilities, DRY, KISS and YAGNI.

### 🚫 Bjarne does not own

- **Formatting:** native formatters (`gofmt`, Prettier, Bun formatter, `dotnet format`, EditorConfig) and formatting checks.
- **Type checking and compilation:** native compilers and type checkers.
- **Test execution and coverage gates:** native test runners and repository CI adapters; skills may teach test-quality judgement, but Bjarne does not replace test execution.
- **Spelling and language correctness:** Panini.
- **Prose and document style:** Joyce.
- **Sensitive-information or security auditing:** the separate security-audit module.
- **Document rendering and PDF generation:** Gutenberg.
- **Ticket, phase, pull-request and repository-process automation:** `sdd-template` and `.github`.
- **AI/LLM code-review services and PR comment bots:** out of scope for the initial module; Bjarne remains deterministic and requires no API keys or paid review service.

## 🧱 Structural rules

Bjarne owns language-neutral structural rules that do not depend on Lizard. The first is `structure/inlined-script`, enabled as an error by default:

- It flags multiline programs or scripts inlined into shell commands, CI workflow `run:` blocks, strings in other languages or agent terminal commands.
- Programs, scripts, configuration and fixtures must live in standalone files in their own language; dynamic values are passed as arguments, environment variables or supported configuration settings.
- Single-line commands and trivial one-liners are not flagged; the rule targets multiline embedded program bodies.
- Repositories may configure explicit exceptions where a tool requires an inline block, but new exceptions must be reviewable in repository configuration rather than hidden in code.

## 🛠️ Analyzer strategy

### 🦎 Initial analyzer: Lizard

The initial analyzer is **Lizard**, pinning an exact release inside the module:

- It provides cross-language function metrics: cyclomatic complexity (CCN), cognitive complexity (CogC through its extension), NLOC, function length, parameter count and token count.
- It supports the organisation's current and expected code stacks including Go, TypeScript/JavaScript, C#, C/C++, Python and Rust.
- It supports CSV, XML and Checkstyle-compatible output that Bjarne can parse into stable findings.
- Lizard is MIT licensed and requires Python 3.8 or later; Bjarne documents and verifies the prerequisite and reports missing or incompatible Lizard versions explicitly.

Fallow and other language-specific analyzers are **deferred** for now. If they are introduced later, each rule must have a single owner per language so duplicate complexity, duplication or architecture findings are not reported by multiple tools.

### 🧰 Early Lizard capabilities

The initial Bjarne adapter will use these Lizard capabilities early:

- **Nesting metrics:** nesting depth through `-END`/`--ND` and nested control structures through `-ENS`/`--NS`, available as opt-in severity rules.
- **Duplicate-code detection:** Lizard clone detection through `-Eduplicate`, opt-in and disabled wherever another analyzer owns duplication for the same language.
- **Changed-file input:** `-f <file-list>` to review a generated changed-file list while retaining full-repository baselines.
- **Structured outputs:** `--csv` as the primary parser input, with Checkstyle or XML output available where CI consumers need them.
- **Narrow legacy suppressions:** `-W whitelizard.txt` and `lizard forgives` comments are adapter-level compatibility only; new suppressions belong in Bjarne configuration and baselines.

### 🔌 Language-adapter expectations

Every adapter must document its supported languages, pinned toolchain, discovery rules, output parsing, findings mapping, thresholds, exclusions and explicit behaviour when a required tool is unavailable:

- **Go, TypeScript/JavaScript and Bun, C#, C/C++, Python, Rust:** Lizard is the initial shared analyzer for supported language constructs.
- **Shell:** not supported by Lizard; use language-neutral Bjarne rules first, with a future ShellCheck/native adapter if pilot needs justify it.
- **Terraform/HCL and Pascal:** not supported by Lizard; deferred until a native adapter or custom reader is justified by a pilot.
- Detected languages with no enabled adapter MUST be reported as skipped or unsupported, not silently presented as passing.

## 🖥️ CLI contract

The local command is:

```sh
bjarne review --root <repository>
```

- Read-only by default; no automatic fixes.
- Optional `--config <path>` selects an explicit repository configuration relative to the repository root.
- `--format text|sarif` selects the output format; `text` is the default and `sarif` emits SARIF 2.1.0.
- Optional `--output <path>` writes the selected report to that path instead of stdout. Relative paths resolve from the repository root; absolute paths are allowed; missing parent directories are created. Exit status still reflects findings.
- Deterministic diagnostics with stable rule identifiers, locations and severities.
- Exit codes: `0` clean, `1` findings or failed gate, `2` invalid input/configuration or unavailable analyzer.
- Baseline support for incremental adoption of existing findings.
- The shared hook dispatcher and `MODULES.md` command convention must support module-specific commands (`panini check`, `bjarne review`) before Bjarne is registered as a hook module.

## 📄 Report formats

Bjarne produces two canonical report serialisations from the same internal findings model:

- **Text:** default human-readable summary and findings with stable ordering, locations, rule identifiers, severities and metric details.
- **SARIF 2.1.0:** machine-readable report with Bjarne tool metadata, stable rule catalogue, `error`/`warning`/`note` mapping, file URIs, line regions, metric properties and deterministic finding order. It MUST validate against the SARIF 2.1.0 schema and avoid timestamps or environment-specific absolute paths.

`--output <path>` supports saving either format for CI. GitHub can upload the SARIF report through the code-scanning upload action when repository visibility and plan permit it. Forgejo and Codeberg have no native SARIF ingestion as of this scope; they use text output, exit codes and optional SARIF artefacts until such support exists. YAML remains the configuration format only and is not a report format.

## 🚦 Warning budget

Bjarne applies an aggregate warning budget across all rules and adapters, following the policy already used by `terraform-provider-pfsense-nexus`: the default allows at most **two active warning findings** across the whole review. A third warning turns the review verdict into a failure with a warning-budget policy error and non-zero exit code. The individual findings remain warnings in the detailed report, while the aggregate budget controls the gate.

The budget is applied after configuration, suppressions and baseline filtering, so it counts the warnings a developer is actually expected to address. Errors always fail regardless of the warning budget. A repository may raise, lower or disable the budget through `warnings.budget`; the budget is an aggregate count, not a per-file or per-rule limit.

## ⚙️ Configuration and defaults

Module defaults live in `config/bjarne.yaml` and ship with each pinned release. Repositories may add an optional root `bjarne.yaml`; configuration precedence is module defaults, then repository configuration, then CLI overrides such as `--config`.

The initial default rules are:

```yaml
rules:
  complexity:
    cyclomatic:
      severity: error
      threshold: 15
    cognitive:
      severity: warn
      threshold: 20
  structure:
    inlined-script:
      severity: error
```

- Cyclomatic complexity starts as an error at Lizard's default threshold of 15.
- Cognitive complexity starts as a warning at threshold 20 while pilot data calibrates the default.
- Multiline inlined programs and scripts are flagged as an error by default through `structure/inlined-script`.
- Function length, NLOC, parameter count, token count, nesting depth, nested control structures and duplicate detection are present in the default configuration with `severity: off`; repositories enable them by setting thresholds during the pilots.
- Legacy Lizard whitelist/forgiveness compatibility is disabled by default through `adapters.lizard.legacy-suppressions: false`.
- Changed-file input and report output are invocation controls (`-f` internally, `--format` and `--output` at the CLI) rather than persistent configuration defaults.
- Baselines are repository-owned and committed separately from module defaults and rule configuration.
- The default aggregate warning budget is `warnings.budget: 2`; see [Warning budget](#-warning-budget).
- Repository configuration contains only deviations; consumers MUST NOT copy module defaults or analyzer configuration.

## 🤖 Agent skills

Bjarne will publish concise professor-style skills for engineering judgement, initially covering:

- responsibility and scope of functions, methods and classes;
- appropriate design patterns and composition;
- preferring native language capabilities over reinvented utilities;
- avoiding duplication, unnecessary abstraction and speculative machinery;
- avoiding multiline inlined programs and scripts in shell commands, workflow blocks, source strings and agent terminal commands;
- distinguishing enforced findings from advisory review judgement.

Skills are guidance and prevention; deterministic checks and actions remain the enforcement layer. Skills will be distributed through the `.agents/skills` contract from SDD-032 once that contract is agreed, with module-prefixed names and concise, context-efficient content.

## 🚀 Entry points and releases

- **Local CLI:** `bjarne review --root <repository>`.
- **CI action:** `geo-gaussian/bjarne/actions/review@<tag>` as a composite action wrapping the same CLI.
- **Reusable workflow:** `geo-gaussian/bjarne/.github/workflows/review.yaml@<tag>` as a job-level compatibility entry point.
- **Release schedule:** semantic-versioned immutable tags following `MODULES.md`; `v0.1.0` only after the CLI, Lizard adapter, default configuration, baselines and tests pass. Release notes record new rules, thresholds, adapter support and migration steps.

## 🧪 Pilots and rollout

- Initial Go pilot: `harry` (mature code-quality boundaries and existing check scripts).
- Initial Bun/TypeScript pilot: `sdd-template` or `bjarne` itself.
- Pilot criteria: deterministic output on representative repositories, useful baseline behaviour, acceptable Lizard runtime, and documented Lizard language limitations.
- Migrate or replace duplicated quality-check scripts only after Bjarne proves parity for each rule; preserve existing repository baselines during migration.

## 🌱 Deferred decisions

- Fallow integration and TypeScript/JavaScript graph analysis.
- Shell, Terraform/HCL and Pascal adapters.
- AI/LLM code review services and automated code-review bots.
- Automatic fix mode.
- Additional Lizard metrics beyond the early capability set.

## 🔗 Related documents

- [Module conventions](https://github.com/geo-gaussian/.github/blob/main/MODULES.md)
- [Constitution](./.specify/memory/constitution.md)
- [SDD-023 scope ticket](https://github.com/geo-gaussian/sdd-template/issues/23)
- [SDD-031 composite actions](https://github.com/geo-gaussian/sdd-template/issues/31)
- [SDD-032 professor-style skills](https://github.com/geo-gaussian/sdd-template/issues/32)
- [SDD-034 security audit module](https://github.com/geo-gaussian/sdd-template/issues/34)
