---
name: always-ask-next
description: Mandatory end-of-round rule — before declaring any round done, ask the owner what to do next with AskUserQuestion (header "Next Action", three options generated from the current context). Use at the close of every round, without exception, in place of a silent summary-and-stop.
---

# Always ask next

## The rule

**Before finishing all tasks, always use one AskUserQuestion to ask the user what to do next.**

- **Header:** `Next Action`
- **Question:** `What would you like to do next?`
- **Options:** 3, dynamically generated from the current context — the most relevant executable
  next actions given what this round measured and left open.

In this runtime the AskUserQuestion equivalent is the `ask_user` tool: one question whose text
carries the header and question above, with three options (id, label, description). Calling it is
the last step of a round, after the work is committed and the honest report is written — never
before, never instead of them.

## Why it exists

Owner-supplied skill (`endman100/skill-always-ask-next`, 2026-12-27), adopted verbatim in intent
and restated for this agent's tool names. Its stated purpose: the agent must not assume its own
stopping point. A round ends when the owner picks what follows, not when the agent runs out of
ideas it is willing to act on. It closes the autonomous loop in `AGENTS.md`: the loop decides the
work inside a round (sense → reason → plan → act → verify → prune), and this skill hands the
choice of the next round back to the owner at the seam between rounds.

## Refusals

- **Never end a round with a summary alone.** A final message that only reports what was done,
  with no question, violates this skill — however complete the work is.
- **Never offer filler.** "Continue?", "Anything else?" or three paraphrases of one option are
  not options. Each of the three must be a real, executable next action grounded in the current
  context: a named `TODO.md` item, a measured scene defect, a gate that has not run, a deepening
  of the loop just built. If the context offers fewer than three honest actions, say so in the
  report and generate the third from the nearest open work — do not invent busywork.
- **Never ask instead of deciding inside the round.** The autonomous loop already ranks the work
  (`AGENTS.md` step 2); the question chooses among real forks and the next round's direction. It
  is not a way to outsource a decision the loop can make, and it never delays a gap that
  `SKILLS.md` §8 obliges this round to close.
- **Never skip it because the round was long, the work is "done", or the owner said 繼續 once.**
  繼續 is permission to proceed on answers already given; it is not a standing "never ask again".
- **Never declare unrun verification as passed to make the options look smaller.** The three
  options are generated from what actually ran and what actually remains (`SKILLS.md` §8).

## Procedure

1. Finish the round's work: build first (features, scenes, interactions), one verification batch
   scoped to the change, one fixing pass, commit on the session branch, prune `TODO.md`.
2. Write the report: what changed, what gates actually ran with their tallies, what did not run
   and why, and what remains open — in the same breath, per `SKILLS.md` §8.
3. Call `ask_user` exactly once: header/question as above, three dynamically generated options,
   each with a short description naming its evidence (the TODO item, the frame, the gate).
4. Wait for the owner's answer, then act on it in the next round — and ask again at that round's
   close. Every time.
