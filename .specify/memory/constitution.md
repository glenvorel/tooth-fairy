<!--
SYNC IMPACT REPORT
==================
Version change: (none) → 1.0.0 (initial ratification)
Modified principles: N/A — initial creation
Added sections:
  - Core Principles (I–V)
  - Quality Gates
  - Development Workflow
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ Constitution Check section already present; gates now defined
  - .specify/templates/spec-template.md ✅ User Scenarios section aligns with Test-First principle
  - .specify/templates/tasks-template.md ✅ Phase structure aligns with Quality Gates principle
Deferred items: None
-->

# tooth-fairy Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)

Every change MUST leave the codebase in a better or equal state of quality —
never worse. Concretely:

- Code MUST pass all configured linters and static-analysis checks with zero
  warnings before merging.
- Functions and modules MUST have a single, clearly named responsibility.
  Multi-responsibility code MUST be split before review approval.
- Technical debt MAY be introduced only when explicitly justified via a
  `TODO(debt):` comment referencing a tracked issue; untracked debt is a
  blocking defect.
- All code MUST be reviewed by at least one peer before merging to the default
  branch. Self-merge is prohibited except for automated dependency updates.
- Dead code, commented-out blocks, and unused imports MUST be removed — they
  are not permitted in merged code.

**Rationale**: Sustained velocity depends on a clean, navigable codebase.
Accumulated untracked debt compounds, raises onboarding cost, and produces
defects; a zero-tolerance policy enforced at review prevents this.

### II. Test-First (NON-NEGOTIABLE)

New functionality MUST follow a strict Red-Green-Refactor cycle:

1. Write a failing test that captures the required behaviour.
2. Obtain explicit confirmation (code review or pair-session sign-off) that
   the test accurately describes the requirement.
3. Write the minimum production code to make the test pass.
4. Refactor while keeping all tests green.

Exceptions (e.g., exploratory spikes) MUST be time-boxed, tracked in a spike
branch, and MUST NOT be merged without subsequent test coverage added before
the PR is raised.

**Rationale**: Tests written after the fact tend to mirror the implementation
rather than the requirement, reducing their value as safety nets. Test-First
ensures requirements are unambiguous before code is written.

### III. Testing Standards

All code MUST maintain quantified coverage and quality thresholds:

- **Unit tests**: MUST cover every public function/method. Line coverage MUST
  be ≥ 85%; branch coverage MUST be ≥ 75%.
- **Integration tests**: REQUIRED for all service boundaries, external I/O,
  and database interactions. Contract tests are REQUIRED whenever a shared API
  schema changes.
- **End-to-end tests**: REQUIRED for every P1 user story acceptance scenario
  defined in the feature spec.
- Tests MUST be deterministic and isolated — flaky tests MUST be quarantined
  and fixed within one sprint of detection.
- Test names MUST follow the pattern `test_<what>_<when>_<expected>` (or
  language-idiomatic equivalent) to serve as living documentation.

**Rationale**: Meaningful coverage thresholds and naming conventions transform
the test suite into a reliable specification, enabling confident refactoring
and safe deployments.

### IV. User Experience Consistency

Every user-facing surface MUST adhere to the project's established design
system and interaction patterns:

- Visual language (typography, colour palette, spacing scale, iconography)
  MUST be sourced exclusively from the design tokens defined in the shared
  component library — ad-hoc inline values are prohibited.
- User flows MUST follow the interaction patterns documented in the UX
  pattern library. Deviations MUST be approved by the UX lead and the pattern
  library updated before the feature ships.
- All UI components MUST meet WCAG 2.1 AA accessibility standards; this is
  verified by automated axe-core checks in CI and manual keyboard-navigation
  testing before each release.
- Copy (labels, error messages, empty states, tooltips) MUST follow the tone
  guide. Error messages MUST be actionable — they MUST tell the user what to
  do, not just what went wrong.

**Rationale**: Inconsistent UX erodes user trust and increases support burden.
Enforcing a shared design system ensures a coherent product experience even as
the team and feature surface grow.

### V. Performance Requirements

Features MUST meet measurable performance budgets before shipping:

- **API / backend response time**: p95 latency MUST be ≤ 200 ms under the
  defined load profile (documented per feature in the plan).
- **Frontend time-to-interactive**: MUST be ≤ 3 s on a simulated mid-range
  device (4× CPU throttle, Fast 3G) as measured by Lighthouse.
- **Memory**: Services MUST not exceed their documented memory budget under
  sustained load; unbounded memory growth (leaks) is a blocking defect.
- **Regression prevention**: Any change that degrades a tracked performance
  metric by > 10% MUST include a documented justification and a follow-up task
  to restore the budget within the same sprint.
- Performance benchmarks MUST be run in CI on every PR targeting the default
  branch.

**Rationale**: Performance is a feature. Establishing budgets up front and
enforcing them in CI prevents the gradual degradation that is otherwise
invisible until it reaches a user-visible threshold.

## Quality Gates

All features MUST pass the following gates before merge to the default branch:

1. **Linting & static analysis** — zero warnings; enforced in CI.
2. **Unit + integration test suite** — 100% pass rate; coverage thresholds met.
3. **Performance benchmarks** — no metric regressed by > 10% without
   documented justification.
4. **Accessibility audit** — automated axe-core scan passes with zero critical
   or serious violations.
5. **Peer code review** — at least one approved review from a team member
   other than the author.
6. **Constitution compliance check** — reviewer explicitly confirms adherence
   in the PR description using the checklist in `plan.md`.

No gate may be bypassed without written approval from the project lead, logged
in the PR. Bypass approvals MUST include a follow-up task created before
merge.

## Development Workflow

- Feature work MUST begin on a dedicated feature branch created from the
  latest default branch.
- Every PR MUST reference the feature spec and include a completed Constitution
  Check (from `plan.md`) in its description.
- Commits MUST follow Conventional Commits format
  (`type(scope): description`). Merge commits are prohibited; squash or rebase
  merge strategies are used exclusively.
- Breaking changes MUST be documented in `CHANGELOG.md` before the PR is
  approved.
- Dependencies MUST be pinned to exact versions in production manifests;
  automated dependency-update PRs (e.g., Dependabot) are reviewed and merged
  at least weekly.

## Governance

This constitution supersedes all other project practices. Where conflict
exists between this document and any other artifact (README, wiki, verbal
agreement), this constitution takes precedence until formally amended.

**Amendment procedure**:

1. Open a PR modifying `.specify/memory/constitution.md` with a clear
   rationale for the change.
2. Increment `CONSTITUTION_VERSION` according to semantic versioning rules
   (MAJOR: principle removal/redefinition; MINOR: new principle/section;
   PATCH: clarification/wording).
3. Update the `LAST_AMENDED_DATE` to the merge date.
4. Run the propagation checklist (templates, README, command docs) and confirm
   updates in the PR description.
5. Require approval from at least two team members before merging.

All PRs and code reviews MUST verify compliance with the five Core Principles.
Non-compliance is a blocking finding.

**Version**: 1.0.0 | **Ratified**: 2026-05-22 | **Last Amended**: 2026-05-22
