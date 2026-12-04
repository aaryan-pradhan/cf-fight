# cf-fight

## How code is written here

Agents are the only readers of this code; Aaryan never reads it. Optimise
for the next agent changing it in the fewest tokens:

- The best code is the code not written. Use the `ponytail` skill on every
  change: the lazy solution that works, no speculative code.
- Few files, small and flat, plain names, one place per behaviour.
- Anything that needs no judgment is a zero-token script, never a Claude
  call (`docs/adr/0002-claude-only-judges-scripts-do-the-rest.md`).

## Agent skills

### Issue tracker

GitHub Issues on aaryan-pradhan/cf-fight, via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
