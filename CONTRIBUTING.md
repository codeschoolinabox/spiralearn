# Contributing

Thank you for your interest in contributing!

## Quick Start

1. Fork and clone the repository
2. Install dependencies with node 22.18+ or 24.11+ and npm 11.17+: `npm install`
   (see [README § Getting Started](./README.md#getting-started))
3. Create a feature branch: `git checkout -b feature/your-feature`
4. Make your changes following our conventions (see the `conventions` skill,
   `.claude/skills/conventions/SKILL.md`)
5. Run tests: `npm test`
6. Run full validation: `npm run validate`
7. Submit a pull request

## Development Guidelines

- Follow all conventions in
  [the `conventions` skill](./.claude/skills/conventions/SKILL.md)
- Maintain pure functional approach
- Add tests in a `tests/` subdirectory alongside source (see
  [the `conventions` skill § Test Organization](./.claude/skills/conventions/testing.md#test-organization))
- Keep a directory's `README.md` and `DOCS.md`, where it has them, current with
  its code (see
  [the `conventions` skill § Folder signals and the index door](./.claude/skills/conventions/codebase-conventions.md#folder-signals-and-the-index-door))
- Update documentation as needed

Full conventions with rationale and examples: see [DEV.md](./DEV.md).

## Reporting Issues

When reporting issues, please include:

- Clear description of the problem
- Minimal code example reproducing the issue
- Expected vs actual behavior
- Your environment (Node version, OS)

## Pull Request Process

1. Run `npm run validate` (typecheck, governance check, hook tests, format
   check, tests and lint must all pass)
2. Update relevant documentation
3. Ensure each modified directory's `README.md` and `DOCS.md`, where it has
   them, are current
4. Follow existing code patterns
5. Keep commits focused and descriptive
6. Reference any related issues

## Code of Conduct

See [CODE-OF-CONDUCT.md](./CODE-OF-CONDUCT.md) for our community guidelines.

## Questions?

Open an issue for clarification or discussion about potential changes.

## License

By contributing, you agree that your contributions will be licensed under the
project's MIT License.
