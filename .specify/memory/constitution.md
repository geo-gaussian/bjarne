# 🧭 Bjarne Constitution

## 🧱 Core Principles

### 🛡️ I. Safety First

Bjarne reviews code and repository guidance without damaging the consumer repository, its history or its secrets. Checks and skills MUST NOT modify files unless an explicit write or fix mode is requested, MUST NOT expose credentials or sensitive content in diagnostics, and MUST treat checked code and configuration as untrusted input. Any automated remediation MUST be reviewable and reversible.

### 🧩 II. Testable Seams

Language-specific rules MUST sit behind narrow adapters so the core can be tested with deterministic source fixtures and rule outcomes. CLI, action and skill entry points MUST remain thin wrappers over shared rule definitions. External tools and repository mutation MUST be injectable or isolated so behaviour can be verified without a live consumer repository or host side effects.

### ✅ III. Evidence Over Assertion (NON-NEGOTIABLE)

Every changed rule MUST include focused positive and negative fixture tests, including failure cases. Included executable packages MUST reach 100% statement coverage unless an explicit exclusion and rationale are recorded. Language-adapter claims MUST identify the languages and toolchain versions actually verified; unverified or advisory rules MUST be reported as such rather than presented as enforced findings.

### 📐 IV. Deterministic and Reversible Design

Identical inputs and rule versions MUST produce deterministic diagnostics in stable order with stable identifiers and severities. Reports MUST distinguish errors from advisory warnings, and any fix MUST be explicit opt-in and reviewable. Rule metadata and configuration MUST be versioned so rules and outputs can be migrated deliberately.

### ⚙️ V. Technology and Platform Constraints

The module uses pinned Bun and strict TypeScript tooling with dependency lifecycle scripts disabled. Supported language adapters and pinned toolchains must be documented in the module; an operating system, language or toolchain MUST NOT be presented as supported until verified. The module is public and MUST NOT contain consumer-specific secrets, paths or code.

### ♻️ VI. DRY (Don't Repeat Yourself)

Code-quality rules, boundary definitions, skills and checks MUST each have one canonical home in Bjarne, reusing Panini for language correctness, Joyce for document style and the future security-audit module for sensitive-information policy. Reuse native compiler, formatter, linter and test capabilities instead of reimplementing them; a consumer MUST reference the module rather than copy its rules or skill text.

### 🧭 VII. KISS (Keep It Simple and Straightforward)

Prefer small, explicit rules and native language capabilities over large custom frameworks or speculative rule engines. Reports MUST be concise, actionable and prioritised by severity. Complexity in checks or configuration MUST have a present need and a maintenance owner.

### 🌱 VIII. YAGNI (You Aren't Gonna Need It)

Implement only the code-quality concerns and language adapters approved through the module scope and reviewed requirements. Do not add speculative checks, plugin APIs, language adapters or configuration options before a real consumer need and test plan exist. Future ideas belong in the module scope or tickets.

## ⚖️ Governance and Amendment Rules

This constitution governs how work is done in this repository; the BRD and reviewed specifications govern required behaviour. `AGENTS.md`, `CONTRIBUTING.md` and `DEVELOPMENT.md` provide day-to-day guidance and MUST remain consistent with this document. Generic SDD, ticket, pull-request, style and quality-check procedures live in those documents and the `sdd-template` conventions rather than being duplicated here.

Merge authority rests with the maintainer. Agents and automation MUST open a pull request and stop there: passing checks make a pull request ready for review, not complete. Agents MUST NOT merge, squash, rebase or otherwise land a pull request, and MUST NOT push to the default branch unless the maintainer explicitly authorises it.

Amendments MUST be proposed by pull request against `.specify/memory/constitution.md`, reviewed and ratified by the maintainer. Version numbers follow semantic versioning: MAJOR for a removed or redefined principle, MINOR for a new principle or materially expanded obligations, and PATCH for clarifications that change no obligation. Every pull request MUST state compliance with these principles and justify any deviation; unresolved violations block merge.

**Version**: 1.0.0 | **Ratified**: 2026-12-31 | **Last Amended**: 2026-12-31
