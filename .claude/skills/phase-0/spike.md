# The spike

How a spike is run. When one is required, and what it leaves behind, is in
[the skill's § Spike](./SKILL.md#spike): a spike measures how something outside
this code behaves — git, a CLI, a parser library, the Claude harness, the
browser or the DOM, the file system, a file format — before a contract states
it.

## Before the run: the questions

Write the questions into the plan file first, one per behaviour the contract
will state — what `git grep -z` prints for a path holding a newline, whether the
yaml parser keeps a duplicate key, what the harness hands a subagent. A question
written after the run asks what the run happened to show, not what the contract
needs.

## The run

- Throwaway code in the session's scratchpad, under `spike/<name>/`, never in
  the repository. A git repository the spike needs is made there with
  `git init`, and git and node run there by absolute path or with `-C`.
- Only the tools the repository already has. A package it lacks is put to the
  human before it is installed, even into the scratchpad.
- Time-boxed to 30 to 60 minutes. Past that, stop and report which questions are
  answered and which are not; the rest go to the human.

## After the run: what survives

- **The facts list**, in the plan file: each behaviour with the command that
  showed it, the tool's version (`git --version`, the `version` field of the
  package's `package.json` under `node_modules/`) and the output, each tagged
  `[measured:]`.
- **The raw outputs**, which the tests that rest on them copy verbatim as their
  inline data ([`conventions` testing.md](../conventions/testing.md)) — a
  recalled output is not a fixture.
- **Each surprise**, turned into a clause of the contract — in the JSDoc of the
  stub it governs — or a stated limit.
- **Each option's attack surface**, where the human is choosing between options:
  what an untrusted input could reach under each, measured rather than argued.

The scratchpad code is thrown away; nothing from it enters the repository but
the outputs the tests quote.
