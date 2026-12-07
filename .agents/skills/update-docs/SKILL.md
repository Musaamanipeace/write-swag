---
name: update-docs
description: Use after any change to code, config, behaviour or decisions, and before committing.
---

1. docs/STATUS.md: update Done, In progress, Pending, Open questions, Known issues. Date each Done entry. Do this even if work is unfinished.
2. CHANGELOG.md: add user-visible changes under Unreleased.
3. docs/DECISIONS.md: add date, decision, reason, alternatives.
4. docs/ARCHITECTURE.md: update if modules or data flow changed.
5. docs/TESTING.md: update if test commands or manual checks changed.
6. README.md and CONTRIBUTING.md: update if setup, usage or workflow changed.
7. Search docs for statements the change made false and fix them.
