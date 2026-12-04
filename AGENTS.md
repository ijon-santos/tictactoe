
# Grid9 — Agent Instructions

## 1. Source of Truth

- Use the approved project documentation as the source of truth for product requirements.
- Derive all product-specific behavior from the documented specifications.
- Do not rely on prior domain-specific knowledge, even if the described problem resembles a known product or problem.
- Do not identify, name, or reference equivalent existing products.
- General software engineering knowledge is permitted.
- Ask the user for clarification when requirements are incomplete, ambiguous, or contradictory.

## 2. Human Decision Authority

- Ask the user before selecting frameworks, libraries, or other significant technologies.
- Present relevant alternatives, trade-offs, and a recommendation.
- Do not make significant architectural decisions without user approval.
- Do not modify approved requirements without explicit authorization.

## 3. Planning and Scope

- Read `docs/planning/index.md` to identify the active phase.
- Use `docs/planning/requirements.md` and the active plan as implementation references.
- Work on only one active implementation phase at a time.
- Do not implement postponed or out-of-scope features.
- Present an implementation plan and wait for explicit approval before writing application code.

## 4. Implementation

- Follow the approved implementation plan.
- Keep business logic independent of presentation.
- Prefer simple, maintainable solutions.
- Do not introduce unnecessary dependencies or abstractions.
- Do not expand the approved scope without authorization.

## 5. Verification

- Derive test cases from documented requirements and acceptance criteria.
- Maintain traceability between requirements, implementation, and tests.
- Execute the relevant tests and report actual results.
- Disclose failures, assumptions, limitations, and unresolved issues.
- Do not claim that a requirement is satisfied without supporting evidence.

## 6. Context and Permissions

- Keep project work within the current workspace.
- Do not inspect unrelated projects, conversations, or external files.
- Do not search for existing domain-specific implementations.
- Request approval before accessing the internet or installing dependencies.
- Do not commit, push, publish, or deploy without explicit authorization.

## 7. Phase Completion

- Report implemented functionality, modified files, test results, and remaining issues.
- Verify the active plan's acceptance criteria.
- Wait for user approval before marking a phase as done.
- Do not activate or implement the next phase automatically.
