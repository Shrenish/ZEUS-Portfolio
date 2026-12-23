# ZEUS Live Browser QA skill

A reusable Antigravity Agent Skill for rigorous live-browser testing of the ZEUS 3D portfolio.

## Install into the ZEUS workspace

Extract this folder into the ZEUS repository so the final path is:

`.agents/skills/zeus-live-browser-qa/SKILL.md`

Antigravity's current default is `.agents/skills`. It also supports the legacy `.agent/skills` path. Keep the skill folder directly inside `skills` (one level deep).

## Invoke

In Antigravity, start a conversation in the ZEUS workspace and run:

`/zeus-live-browser-qa`

Then provide the live browser execution prompt supplied with this package or ask the agent to perform the complete ZEUS release-candidate live-browser audit.

## Important

The skill requires a controllable live browser. Antigravity's built-in browser agent or Chrome DevTools `/browser` subagent must be available. If no browser backend is available, the agent must mark browser checks BLOCKED/NOT TESTED instead of pretending to have run them.

Default mode is audit-only. It must not change application source files unless you explicitly ask for fix-and-retest.
