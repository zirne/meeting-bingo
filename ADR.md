# Architecture Decision Records

Why the project is built the way it is. AGENTS.md lists what must not be broken;
this file records the reasoning, the alternatives weighed, and what each choice
costs, so future changes can disagree with a *record* instead of rediscovering
the same arguments.

## How to use this file

- Append a new record whenever an architectural or behavioural choice is made or
  changed. Never edit or delete an old record's decision - write a new record and
  mark the old one `Superseded by ADR-00NN`.
- Statuses: `Proposed` (under discussion, not binding), `Accepted` (binding),
  `Superseded by ADR-00NN` (kept for history).
- Open questions stay in ISSUES.md. A question becomes a record only once
  decided; until then it is not an ADR.
- Backfilled records are dated when they were written down, with a note that the
  decision predates the record.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| - | (none yet) | - |

## Template

    ## ADR-00NN: <short title of the decision>
    Date: YYYY-MM-DD   Status: Proposed | Accepted | Superseded by ADR-00MM

    Context: the problem or pressure that forced a choice.

    Decision: what was chosen, in one or two sentences.

    Alternatives: the options considered, with pros and cons, and why they were
    rejected.

    Consequences: what the choice makes easy, what it makes hard or impossible,
    and what silently breaks if it is undone.

    Evidence: AGENTS.md bullet(s) that guard it, plus file:line references.
