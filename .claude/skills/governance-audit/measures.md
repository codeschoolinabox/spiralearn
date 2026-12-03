# Measures

The record shapes the audit reads and the fixed recipes it runs
([SKILL.md § Measure](./SKILL.md#measure)), so that two reports measure the same
things the same way. Every recipe is read-only: it reads named fields — usage,
timestamps, tool names, a `Read`'s inputs, the human's answers, a subagent's
meta — and never a `tool_result`'s text, which can hold a credential or a
fetched page; it never redirects, `tee`s or deletes. Run each as written, on
`/usr/bin/jq` — the macOS one; a Homebrew `jq` 1.6 comes first on the session's
`PATH` — and keep each `$(...)` to one plain command, since the harness refuses
some compound bash 3.2 one-liners, as it refused one while these recipes were
written. A recipe that breaks on a harness change is fixed here, and the report
names the versions it ran against.

Set first: `FROM=<the window's start, YYYY-MM-DDTHH:MM:SSZ>`,
`G=<from SHA>..<to SHA>`, the window's commits, and
`R=<the repository's shared tree>`; then, per session,
`F=<the session's .jsonl>`, `D="${F%.jsonl}"` and
`P=~/.claude/plans/<its slug>.md`; and, per subagent, `A=<its agentId>`.

## Record shapes

As measured on Claude Code 2.1.322, 2026-11-12:

- A project directory under `~/.claude/projects/` is named from the session's
  launch `cwd`, each `/` turned to `-`; this repository's are every
  `*0-curricula*` directory — the main checkout, other checkouts, scratch
  clones. A name starts with `-`, so give it as `./<name>` or after `--`.
- The harness deletes session files older than its `cleanupPeriodDays` setting,
  unset here, so its default; the oldest file seen on 2026-11-12 was 29–30 days
  old.
- One JSON record per line. An `assistant` record carries `message.usage`
  (`input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`,
  `output_tokens`), `message.model` and `message.content`, whose `tool_use`
  blocks hold `id`, `name` and `input`. One response spans several records with
  its usage repeated: group by `message.id` before summing.
- Every record carries `timestamp`, `sessionId`, `isSidechain`, `cwd`,
  `gitBranch` and `slug` — the session plan's file name,
  `~/.claude/plans/<slug>.md`.
- A `user` record carries the human's text — a string, or an array of `text`
  blocks, a block starting with `<` injected by the harness — or a
  `tool_result`. Its `toolUseResult` is an object or a string, so guard with
  `objects`; an `AskUserQuestion` result's `toolUseResult.answers` maps each
  question to the label the human chose, or, for a multi-select question, an
  array of labels.
- A `cost-state` record carries `totalCostUSD`, `totalDuration`,
  `totalAPIDuration`, `totalToolDuration`, `totalLinesAdded`,
  `totalLinesRemoved` and `modelUsage` per model, subagents included; a session
  can hold several, and the last counts.
- A `system` record with `subtype: "compact_boundary"` is a compaction,
  `compactMetadata.preTokens` to `postTokens`. A `/clear` starts a new session
  file.
- A subagent is `<D>/subagents/agent-<agentId>.jsonl` beside
  `agent-<agentId>.meta.json` (`agentType`, `description`, `model`, and
  `toolUseId`, the parent's `Agent` call). A resumed round is a parent
  `SendMessage` whose `input.to` is that `agentId`; it lands in the same file.
- The context at a request is
  `input_tokens + cache_creation_input_tokens + cache_read_input_tokens`.

## Recipes

### 1. Directories and retention

Each `*0-curricula*` directory, its oldest and newest session file, and its
count:

```sh
cd ~/.claude/projects || exit 1; for d in ./*0-curricula*/; do printf '%s  ' "$d"; find "$d" -maxdepth 1 -name '*.jsonl' -exec stat -f '%Sm' -t '%Y-%m-%d' {} + | sort | sed -n '1p;$p' | tr '\n' ' '; find "$d" -maxdepth 1 -name '*.jsonl' | wc -l; done
```

### 2. Sessions in the window

Each session still running at or after `FROM` — its last record at or after it:
start, end, id, slug, first human text:

```sh
for f in ~/.claude/projects/*0-curricula*/*.jsonl; do /usr/bin/jq -s -r --arg f "$f" --arg from "$FROM" 'def txt: .message.content | if type=="string" then . else (map(select(.type=="text") | .text | select(startswith("<")|not)) | join(" ")) end; [.[] | select(.timestamp)] | select(length > 0 and .[-1].timestamp >= $from) | ([.[] | select(.slug)] | .[0].slug // "-") as $s | ([.[] | select(.type=="user" and (.isMeta|not)) | txt | select(length > 0 and (startswith("<")|not))] | .[0] // "" | gsub("\\s+"; " ") | .[0:70]) as $t | [.[0].timestamp[0:16], .[-1].timestamp[0:16], ($f | split("/") | .[-1] | rtrimstr(".jsonl")), $s, $t] | @tsv' "$f"; done | sort
```

### 3. Cost, time and context

The Claude Code versions that wrote the session (the records' `version` field,
not the CLI's `claude --version`), its last `cost-state`, then its main thread's
requests, context peak and last, requests past 600k, output, the first and last
request past 600k, and compactions:

```sh
/usr/bin/jq -r 'select(.version) | .version' "$F" | sort | uniq -c
/usr/bin/jq -c 'select(.type=="cost-state")' "$F" | tail -1 | /usr/bin/jq -r '"cost $\(.totalCostUSD*100|round/100) · wall \(.totalDuration/36000|round/100) h · api \(.totalAPIDuration/36000|round/100) h · tools \(.totalToolDuration/36000|round/100) h · lines +\(.totalLinesAdded) -\(.totalLinesRemoved)", (.modelUsage | to_entries[] | "  \(.key): $\(.value.costUSD*100|round/100) · output \(.value.outputTokens) · cache read \(.value.cacheReadInputTokens) · cache write \(.value.cacheCreationInputTokens)")'
/usr/bin/jq -s -r '[.[] | select(.type=="assistant" and (.isSidechain|not))] | group_by(.message.id) | map(.[0]) | sort_by(.timestamp) | map(.message.usage | {c: (.input_tokens + .cache_creation_input_tokens + .cache_read_input_tokens), o: .output_tokens}) | "requests \(length) · context peak \(map(.c)|max) · last \(.[-1].c) · past 600k \(map(select(.c > 600000))|length) · output \(map(.o)|add)"' "$F"
/usr/bin/jq -s -r '[.[] | select(.type=="assistant" and (.isSidechain|not))] | group_by(.message.id) | map(.[0]) | sort_by(.timestamp) | map(select((.message.usage | .input_tokens + .cache_creation_input_tokens + .cache_read_input_tokens) > 600000)) | "past 600k from \(.[0].timestamp // "-") to \(.[-1].timestamp // "-")"' "$F"
/usr/bin/jq -r 'select(.type=="system" and .subtype=="compact_boundary") | "compaction \(.timestamp) \(.compactMetadata.trigger) \(.compactMetadata.preTokens) -> \(.compactMetadata.postTokens)"' "$F"
```

### 4. Tool calls and repeated reads

The main thread's tool calls by name, then each file read more than once, how
many of those reads were whole:

```sh
/usr/bin/jq -r 'select(.type=="assistant" and (.isSidechain|not)) | .message.content[]? | select(.type=="tool_use") | "\(.id) \(.name)"' "$F" | sort -u | awk '{print $2}' | sort | uniq -c | sort -rn
/usr/bin/jq -r 'select(.type=="assistant") | .message.content[]? | select(.type=="tool_use" and .name=="Read") | "\(.id)\t\(.input.file_path)\t\(if (.input.offset or .input.limit) then "part" else "whole" end)"' "$F" | sort -u | awk -F'\t' '{n[$2]++; if ($3=="whole") w[$2]++} END {for (k in n) if (n[k] > 1) print n[k], "whole=" w[k]+0, k}' | sort -rn
```

### 5. Answers

How many of the human's answers took the option marked recommended. Each answer
counts once. A multi-select answer counts as recommended when any of its labels
ends with "(Recommended)":

```sh
/usr/bin/jq -s -r '[.[] | select(.type=="user") | .toolUseResult | objects | select(.answers) | .answers[]] | "\(length) answers · \(map(select([if type=="array" then .[] else . end | strings | endswith("(Recommended)")] | any))|length) took the recommended option"' "$F"
```

### 6. Human-gate waits

Each `AskUserQuestion` and `ExitPlanMode`, the seconds from the call to the
human's answer:

```sh
/usr/bin/jq -s -r 'def t: sub("\\.[0-9]+Z$"; "Z") | fromdate; ([.[] | select(.type=="assistant") | .timestamp as $ts | .message.content[]? | select(.type=="tool_use" and (.name=="AskUserQuestion" or .name=="ExitPlanMode")) | {id, name, ts: $ts}] | unique_by(.id) | sort_by(.ts)) as $asks | ([.[] | select(.type=="user") | .timestamp as $ts | (.message.content | arrays | .[]) | select(.type=="tool_result") | {key: .tool_use_id, value: $ts}] | from_entries) as $res | $asks[] | select($res[.id]) | "\(.name) \(($res[.id]|t) - (.ts|t)) s at \(.ts)"' "$F"
```

### 7. Largest gaps

The five longest silences on the main thread — a human away, a background agent
running:

```sh
/usr/bin/jq -s -r 'def t: sub("\\.[0-9]+Z$"; "Z") | fromdate; [.[] | select((.type=="assistant" or .type=="user") and (.isSidechain|not))] | sort_by(.timestamp) | [range(1; length) as $i | {g: ((.[$i].timestamp|t) - (.[$i-1].timestamp|t)), at: .[$i-1].timestamp}] | sort_by(-.g) | .[0:5][] | "\(.g) s after \(.at)"' "$F"
```

### 8. Subagents

One row per subagent, largest first: type, model, requests, input tokens (cache
reads included), peak context, output, first and last request (UTC), agent id,
description:

```sh
for m in "$D"/subagents/*.meta.json; do [ -e "$m" ] || continue; a="${m%.meta.json}"; /usr/bin/jq -s -r --slurpfile meta "$m" --arg id "${a##*agent-}" '[.[] | select(.type=="assistant")] | group_by(.message.id) | map(.[0]) | sort_by(.timestamp) | (map(.message.usage | .input_tokens + .cache_creation_input_tokens + .cache_read_input_tokens)) as $c | [$meta[0].agentType, ($meta[0].model // "-"), length, ($c|add), ($c|max), (map(.message.usage.output_tokens)|add), .[0].timestamp[11:19], .[-1].timestamp[11:19], $id, $meta[0].description] | @tsv' "$a.jsonl"; done | sort -t"$(printf '\t')" -k4,4 -rn
```

### 9. Rounds and brief sizes

Resumes per agent id (its rounds are one more), then the longest prompts sent to
a subagent, in characters:

```sh
/usr/bin/jq -r 'select(.type=="assistant") | .message.content[]? | select(.type=="tool_use" and .name=="SendMessage") | "\(.id) \(.input.to)"' "$F" | sort -u | awk '{print $2}' | sort | uniq -c | sort -rn
/usr/bin/jq -r 'select(.type=="assistant") | .message.content[]? | select(.type=="tool_use" and (.name=="Agent" or .name=="SendMessage")) | [.id, .name, ((.input.prompt // .input.message // "") | tostring | length), (.input.description // .input.to)] | @tsv' "$F" | sort -u | cut -f2- | sort -t"$(printf '\t')" -k2,2 -rn | head
```

### 10. Commits and fixes

The window's commits, their subject prefixes, and each `fix:` commit with the
commit that last touched each of its paths before it — the work it corrects:

```sh
git -C "$R" log --no-merges --format='%h %ad %s' --date=short "$G"
git -C "$R" log --no-merges --format='%s' "$G" | sed 's/:.*//' | sort | uniq -c | sort -rn
for c in $(git -C "$R" log --no-merges --format=%h --grep='^fix:' "$G"); do git -C "$R" log -1 --format='%h %s' "$c"; git -C "$R" diff-tree --no-commit-id --name-only -r "$c" | while read -r p; do git -C "$R" log -1 --format='  last touched by %h %s' "$c^" -- "$p"; done | sort -u; done
```

### 11. Review lines

Each review line in a session's plan ledger that records a verdict, with its
rounds:

```sh
grep -n -E '(checklist [0-9]|full review).*(PROCEED|CONSIDER|PAUSE) [0-9]+%' "$P"
```

### 12. Reports

What a subagent handed back, one block per round — each `SubagentHandback`
message, or, where it made none, its last text — and nothing else of its file:

```sh
/usr/bin/jq -s -r '[.[] | select(.type=="assistant") | .message.content[]?] as $c | ([$c[] | select(.type=="tool_use" and .name=="SubagentHandback") | .input.message]) as $h | if ($h | length) > 0 then $h[] | "=== report\n" + . else "=== last text\n" + ([$c[] | select(.type=="text") | .text] | last // "") end' "$D/subagents/agent-$A.jsonl"
```
