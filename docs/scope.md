# 📐 Bjarne Module Scope

Bjarne is a geo-gaussian capability module for code quality, maintainability and engineering practice. It is named after Bjarne Stroustrup, the creator of C++. This document records the agreed initial scope from SDD-023 before implementation begins.

The module is guided by the principle that code should be able to be read and enhanced by a developer other than its original author (Dave Thomas, 2009). Deterministic checks identify measurable hotspots, while Bjarne's skills teach the judgement needed to leave code understandable to another developer.

### ✨ What clean code means

Bjarne Stroustrup defines clean code as code that is elegant and efficient, doing one thing well:

- **Straightforward logic:** makes it hard for bugs to hide, with minimal dependencies to ease maintenance.
- **Complete error handling:** follows an articulated strategy; abbreviated handling glosses over details such as memory leaks or race conditions.
- **Near-optimal performance:** avoids tempting people into messy, unprincipled optimisations.

His broader philosophy holds that you should never choose between clarity and speed, a principle behind C++'s zero-overhead design.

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
- File-size budgets for source, script and test files with repository baseline ratchets.
- Language-neutral structural rules for multiline inlined programs and scripts, standalone files, and workflow or Makefile command structure.
- `.editorconfig`-driven layout and readability conformance, including line-length ceilings, indentation, tab width, line endings, final newlines and trailing whitespace.
- Dependency-hygiene checks for declared dependencies that are not referenced by source, tests, build configuration, scripts or runtime configuration, using pinned per-ecosystem adapters.
- Opt-in native-idiom opportunity suggestions for Go, TypeScript and Python through language-aware adapters.
- Scheduled full-repository review profiles, stable finding fingerprints for deduplication, and delegation of ticket publishing to `.github`.
- Stable Bjarne rule identifiers, severity policy, configuration parsing, baselines, deterministic report ordering and machine-readable output.
- Adapter orchestration and normalisation of native analyzer output into Bjarne findings.
- Professor-style engineering skills covering clear responsibility and scope, design patterns, native language capabilities, DRY, KISS and YAGNI.

### 🚫 Bjarne does not own

- **Formatting application:** native formatters (`gofmt`, Prettier, Bun formatter, `dotnet format`) and formatter-specific options still own rewriting files. Bjarne checks `.editorconfig` conformance but does not apply formatting.
- **Type checking, compilation and native language analysis:** native compilers, type checkers and tools such as `go vet`; unused import statements remain native errors rather than Bjarne findings.
- **Test execution and coverage gates:** native test runners and repository CI adapters; skills may teach test-quality judgement, but Bjarne does not replace test execution or coverage thresholds.
- **Spelling and language correctness:** Panini.
- **Prose and document style:** Joyce. Relative Markdown link validation and README badge checks remain documentation tooling.
- **Sensitive-information or security auditing:** the separate security-audit module, including dependency audits and secret-pattern scanning.
- **Document rendering and PDF generation:** Gutenberg.
- **Ticket, phase, pull-request and repository-process automation:** `sdd-template` and `.github`, including pull-request size and description checks, stack gates, phase audits, ticket hygiene and issue creation. Bjarne delegates ticket publishing from scheduled reviews to the `.github` findings publisher and never calls issue APIs directly.
- **Release and CI operations:** release-bundle verification, release-tag helpers, CI status verification and platform build matrices.
- **AI/LLM code-review services and PR comment bots:** out of scope for the initial module; Bjarne remains deterministic and requires no API keys or paid review service.

## 🧱 Structural rules

Bjarne owns language-neutral structural rules that do not depend on Lizard, promoted from the existing `harry` and `bering` quality-check policies:

- **`structure/inlined-script` (error):** flags multiline programs or scripts inlined into shell commands, CI workflow `run:` blocks, Makefile recipes, strings in other languages or agent terminal commands. The program list includes shell interpreters, `awk`, `sed`, `jq` and SQL query programs.
  - Single-line command invocations, one-line filters such as `awk` or `sed`, and one-line SQL queries may remain inline.
  - Multiline interpreter programs, filters, SQL queries, heredocs, line continuations and shell control blocks must live in standalone files in their own language and be invoked by path or the equivalent `-f` file option.
  - Dynamic values are passed as arguments, environment variables or supported configuration settings.
  - The rule also flags shebangs and multiline program or build text embedded in Go source and equivalent embedded strings in other languages.
  - Spec Kit-managed scripts are exempt; any other exception must be reviewable in repository configuration.
- **`structure/automation-command` (error):** workflow `run:` steps and Makefile recipes must invoke one standalone command or script. Workflow `run:` block scalars (`|` or `>`), shell command chaining with `&&`, `||` or `;`, Makefile line continuations, heredocs and inline shell control blocks are rejected.

## 🎨 Layout and readability

The repository `.editorconfig` is the canonical source for language-neutral layout and readability settings, using the shared `sdd-template` configuration: 120-column lines in general, `max_line_length = off` for Markdown and lock files, tab indentation by default, spaces for YAML, `indent_size` and `tab_width` of 2, UTF-8, LF line endings, final newlines and trailing-whitespace trimming (with the `LICENSE` exception).

Bjarne owns `layout/editorconfig` (error), which enforces the effective `.editorconfig` properties for project-owned files:

- `max_line_length`, with `off` disabling the limit and tabs expanded using `tab_width`;
- `indent_style`, `indent_size` and `tab_width`;
- `charset`, `end_of_line`, `insert_final_newline` and `trim_trailing_whitespace`.

`.editorconfig` is canonical for these values and they are not duplicated in `bjarne.yaml`; Bjarne configuration only selects rule severity, exclusions or baselines. Existing violations use the baseline ratchet. If a repository has no `.editorconfig`, the module default matches the shared `sdd-template` settings. Native formatters still rewrite files; Bjarne checks conformance and does not format.

## 📦 Dependency hygiene

Bjarne reserves the deferred, opt-in `dependencies/unused` rule family for unused declared dependencies. It is present in the default configuration with `severity: off` and is implemented after `v0.1.0` proves the core CLI and analyzer orchestration. It reports a dependency declared in a manifest when it is not referenced by source, tests, build configuration, scripts or runtime configuration.

Detection uses one pinned adapter per ecosystem and normalises output into Bjarne findings:

- **Go:** the Go toolchain's read-only `go mod tidy -diff` or a `go list`-based adapter.
- **TypeScript/Bun:** `knip` or `depcheck`, with Fallow considered later under a single owner for TypeScript dependency findings.
- **Python:** `deptry`.
- **Rust:** `cargo-machete` or `cargo-udeps`.
- **C#/.NET, C/C++, HCL:** deferred until a reliable adapter is justified; detected manifests are reported as unsupported or skipped, never silently presented as passing.

Every adapter documents its supported manifests and package managers, pinned tool version, network and offline behaviour, implicit-usage handling and explicit skipped or unsupported behaviour when its toolchain is unavailable. Adapters account for plugins, framework conventions, side-effect imports, type-only packages, optional and peer dependencies, workspace packages, and tools invoked only from scripts or configuration.

Baselines record existing unused dependencies by manifest and dependency name; entries may not grow, newly added unused dependencies are reported, and stale entries fail when a dependency becomes used or is removed. Findings follow the normal severity and warning-budget policy.

## 🧠 Native idiom opportunities

Bjarne reserves the opt-in `idioms/native-opportunity` rule family for hand-written constructs that can be replaced by a native language capability, such as a Go loop searching a slice that could use `slices.Contains`. It is present in the default configuration with `severity: off`, produces advisory findings rather than gate errors, and has no automatic fixes in the initial implementation.

- Initial language adapters are Go, TypeScript and Python only.
- Findings identify the location, language, current pattern, suggested native capability, confidence and rationale using deterministic ordering and stable rule identifiers.
- Detection must be AST-aware and type-aware, respecting language and standard-library versions, imports and build constraints, and confirming semantic equivalence including side effects, ordering, mutation, short-circuiting, custom equality and error handling. Pattern matching alone is insufficient.
- Existing modernisation analyzers may be used through adapters where they meet the contract; Bjarne normalises their findings and does not duplicate native compiler or type-checker errors.
- Start with a small, tested, high-confidence pattern set and expand it only after pilots demonstrate acceptable precision. The professor-style skill teaches the broader preference for native language capabilities.

## 🛠️ Analyzer strategy

### 🦎 Initial analyzer: Lizard

The initial analyzer is **Lizard**, pinning an exact release inside the module:

- It provides cross-language function metrics: cyclomatic complexity (CCN), cognitive complexity (CogC through its extension), NLOC, function length, parameter count and token count.
- It supports the organisation's current and expected code stacks including Go, TypeScript, C#, C/C++, Python and Rust.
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

- **Go, TypeScript/Bun, C#, C/C++, Python, Rust:** Lizard is the initial shared analyzer for supported language constructs.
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
- Scheduled audit invocation can include baselined findings with `--include-baselined`; normal commit and CI gate filtering respects baselines by default.
- The shared hook dispatcher and `MODULES.md` command convention must support module-specific commands (`panini check`, `bjarne review`) before Bjarne is registered as a hook module.

## 📄 Report formats

Bjarne produces two canonical report serialisations from the same internal findings model:

- **Text:** default human-readable summary and findings with stable ordering, locations, rule identifiers, severities and metric details.
- **SARIF 2.1.0:** machine-readable report with Bjarne tool metadata, stable rule catalogue, `error`/`warning`/`note` mapping, file URIs, line regions, metric properties, stable `partialFingerprints` and deterministic finding order. Fingerprints are independent of line-number shifts so scheduled reviews can deduplicate findings across runs. It MUST validate against the SARIF 2.1.0 schema and avoid timestamps or environment-specific absolute paths.

`--output <path>` supports saving either format for CI. GitHub can upload the SARIF report through the code-scanning upload action when repository visibility and plan permit it. Forgejo and Codeberg have no native SARIF ingestion as of this scope; they use text output, exit codes and optional SARIF artefacts until such support exists. YAML remains the configuration format only and is not a report format.

## 🚦 Warning budget

Bjarne applies an aggregate warning budget across all rules and adapters, following the policy already used by `terraform-provider-pfsense-nexus`: the default allows at most **two active warning findings** across the whole review. A third warning turns the review verdict into a failure with a warning-budget policy error and non-zero exit code. The individual findings remain warnings in the detailed report, while the aggregate budget controls the gate.

The budget is applied after configuration, suppressions and baseline filtering, so it counts the warnings a developer is actually expected to address. Errors always fail regardless of the warning budget. A repository may raise, lower or disable the budget through `warnings.budget`; the budget is an aggregate count, not a per-file or per-rule limit.

## 🗓️ Scheduled reviews

Bjarne supports an opt-in proactive review mode that runs the full repository on a schedule, separate from commit and CI delta gates. It reuses the same CLI, rules, canonical reports and deterministic findings model.

- **Cadence:** the reusable scheduled-review workflow and per-repository schedule stub default to weekly. Repositories may configure daily, weekly or monthly runs, with manual workflow dispatch and concurrency protection so overlapping runs do not start.
- **Scope:** scheduled audits review the whole repository, including findings recorded in repository baselines by default through `--include-baselined`; explicit accepted exceptions remain excluded. Normal commit and CI gating continues to respect baselines.
- **Stable identity:** every finding carries a stable fingerprint based on rule ID, repository-relative path, symbol or function and relevant metric key, independent of line-number shifts, and included in SARIF `partialFingerprints`.
- **Ticket publishing:** Bjarne never calls issue APIs directly. Its scheduled workflow invokes the `.github` findings publisher action or reusable workflow at a pinned immutable tag, passing the SARIF report. `.github` owns issue creation, deduplication, updates, title conventions, labels, project-board integration and lifecycle.
- **Issue policy:** the default is one deduplicated issue per finding keyed by fingerprint. Grouping by rule, file or summary and per-run caps are configurable. Repeated runs update existing issues instead of creating duplicates, and rules with `severity: off` produce no findings or tickets.
- **Safety:** scheduled workflows run from the default branch with least-privilege permissions, pinned actions, escaped finding content and no secrets in issue bodies. Bjarne rollout starts with a dry-run report artefact pilot before ticket creation is enabled.

## ⚙️ Configuration and defaults

Module defaults live in `config/bjarne.yaml` and ship with each pinned release. Repositories may add an optional root `bjarne.yaml`; configuration precedence is module defaults, then repository configuration, then CLI overrides such as `--config`. Layout values are read from the repository `.editorconfig` as described in [Layout and readability](#-layout-and-readability), while Bjarne configuration controls rule severity, exclusions and baselines.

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
  file:
    length:
      severity: error
      threshold: 400
      test-threshold: 800
  structure:
    inlined-script:
      severity: error
    automation-command:
      severity: error
  layout:
    editorconfig:
      severity: error
  dependencies:
    unused:
      severity: off
  idioms:
    native-opportunity:
      severity: off
```

- Cyclomatic complexity starts as an error at Lizard's default threshold of 15.
- Cognitive complexity starts as a warning at threshold 20 while pilot data calibrates the default.
- Multiline inlined programs and scripts, including SQL queries, are flagged as an error by default through `structure/inlined-script`; single-line commands, filters and SQL queries remain allowed.
- Workflow `run:` steps and Makefile recipes are checked for single-command structure by `structure/automation-command`.
- File lengths follow the `harry` and `bering` policy by default: source and script files above 400 lines and test files above 800 lines are errors. Generated files, fixtures and managed assets are excluded.
- Function length, NLOC, parameter count, token count, nesting depth, nested control structures and duplicate detection are present in the default configuration with `severity: off`; repositories enable them by setting thresholds during the pilots.
- `layout/editorconfig` enforces the repository `.editorconfig` settings as errors by default without duplicating those layout values in Bjarne configuration.
- `dependencies/unused` is present as an opt-in dependency-hygiene rule with `severity: off`; its ecosystem adapters are deferred until after `v0.1.0`.
- `idioms/native-opportunity` is an opt-in advisory rule with `severity: off` and initial adapters for Go, TypeScript and Python only.
- Legacy Lizard whitelist/forgiveness compatibility is disabled by default through `adapters.lizard.legacy-suppressions: false`.
- Changed-file input and report output are invocation controls (`-f` internally, `--format` and `--output` at the CLI) rather than persistent configuration defaults.
- Baselines are repository-owned and committed separately from module defaults and rule configuration. Baseline entries record existing over-limit maxima, may not grow, new violations fail, and stale entries must fail until removed. Baselines are applied before the warning budget.
- The default aggregate warning budget is `warnings.budget: 2`; see [Warning budget](#-warning-budget).
- Repository configuration contains only deviations; consumers MUST NOT copy module defaults or analyzer configuration.

## 🤖 Agent skills

Bjarne will publish concise professor-style skills for engineering judgement, initially covering:

- responsibility and scope of functions, methods and classes;
- appropriate design patterns and composition;
- preferring native language capabilities over reinvented utilities, and suggesting native idioms only when type, version and semantic checks confirm equivalence;
- avoiding duplication, unnecessary abstraction and speculative machinery, including keeping declared dependencies necessary and used;
- avoiding multiline inlined programs, scripts and SQL queries in shell commands, workflow blocks, Makefile recipes, source strings and agent terminal commands;
- keeping workflows and Makefile recipes to single standalone command invocations;
- respecting file-size budgets and `.editorconfig` layout settings, including line length, indentation and tab width;
- distinguishing enforced findings from advisory review judgement.

Skills are guidance and prevention; deterministic checks and actions remain the enforcement layer. Skills will be distributed through the `.agents/skills` contract from SDD-032 once that contract is agreed, with module-prefixed names and concise, context-efficient content.

## 🚀 Entry points and releases

- **Local CLI:** `bjarne review --root <repository>`.
- **CI action:** `geo-gaussian/bjarne/actions/review@<tag>` as a composite action wrapping the same CLI.
- **Reusable workflow:** `geo-gaussian/bjarne/.github/workflows/review.yaml@<tag>` as a job-level compatibility entry point.
- **Scheduled review workflow:** `geo-gaussian/bjarne/.github/workflows/scheduled-review.yaml@<tag>` invoked by a per-repository schedule stub, defaulting to weekly and delegating ticket publishing to the `.github` findings publisher at a pinned immutable tag.
- **Release schedule:** semantic-versioned immutable tags following `MODULES.md`; `v0.1.0` only after the CLI, Lizard adapter, default configuration, baselines and tests pass. Release notes record new rules, thresholds, adapter support and migration steps.

## 🧪 Pilots and rollout

- Initial Go pilot: `harry` (mature code-quality boundaries and existing check scripts).
- Initial Bun/TypeScript pilot: `sdd-template` or `bjarne` itself.
- Pilot criteria: deterministic output on representative repositories, useful baseline behaviour, acceptable Lizard runtime, and documented Lizard language limitations.
- Migrate or replace duplicated quality-check scripts only after Bjarne proves parity for each rule; preserve existing repository baselines during migration.

## 🌱 Deferred decisions

- Fallow integration and TypeScript graph analysis.
- Dependency-hygiene adapters and enabling `dependencies/unused` beyond its opt-in rule contract.
- Native-idiom adapters beyond Go, TypeScript and Python, automatic native-idiom fixes and enabling `idioms/native-opportunity` by default.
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
