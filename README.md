# create-cli-skill

`create-cli-skill` is a document-first Skill package that teaches an Agent how
to scaffold, validate, and extend Rust-based CLI Skills that follow the local
constitution.

The current package now standardizes richer generated CLI runtime behavior:

- plain-text `--help` plus structured `help`
- user-scoped runtime directories for `config`, `data`, `state`, `cache`, and
  optional `logs`
- an inspectable, overridable `Active Context`
- human-oriented REPL rules for history, completion, and text-first help

## What It Includes

- `SKILL.md`: the Agent-facing contract and operation index
- `instructions/`: step-by-step execution guides for `new`, `validate`, and `add-feature`
- `templates/`: scaffold templates plus optional `stream` and `repl` feature modules
- `constitution.md`: the governing engineering rules for generated projects

## How to Load It Into an Agent

Point your Agent at the repository root, the directory that contains `SKILL.md`.

Typical flow:

1. The Agent reads `SKILL.md`.
2. The Agent follows the linked instruction file for the requested operation.
3. The Agent expands templates, edits the target project, and reports the outcome back to the user.

This package is platform-agnostic. Any Agent that can read markdown files and write project files can use it.

## Available Operations

| Operation     | Document                      | What It Does                                                                                                                                                                                       |
| ------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `new`         | `instructions/new.md`         | Scaffold a complete CLI Skill project from templates, including structured help, runtime directory, and Active Context boilerplate, then verify that it builds, lints, formats, and tests cleanly. |
| `validate`    | `instructions/validate.md`    | Check an existing project against structure, naming, dependency, contract, build, help-surface, runtime-directory, Active Context, and REPL rules, then return a markdown compliance report.       |
| `add-feature` | `instructions/add-feature.md` | Add optional streaming or REPL boilerplate to an existing scaffolded project and re-run build validation with the updated runtime conventions.                                                     |

## Constitution

The governing rules live in [constitution.md](constitution.md). Generated projects and future edits should stay aligned with:

- Principle II: `SKILL.md` is the contract
- Principle III: text I/O behavior, output formats, structured help,
  streaming, Active Context, and REPL rules
- Principle VI: Rust toolchain, dependency, lint, and formatting requirements

When the instructions do not answer a judgment call, use the constitution as the source of truth.

## Contributing

When updating this Skill:

1. Update `SKILL.md` first if the user-visible behavior changes.
2. Keep instruction documents and templates in sync.
3. Validate generated projects with `cargo build`, `cargo clippy -- -D warnings`, `cargo fmt --check`, and `cargo test` where applicable.
4. Preserve document-first workflows: instructions describe the procedure, templates provide the boilerplate.

Before creating a commit in this repository:

1. Run `npm ci` to install the repository automation toolchain.
2. Run `npm run prepare` to install the local hooks through `husky`.
3. Use Conventional Commit messages such as `feat: ...`, `fix: ...`, or `docs: ...`.
4. Expect staged Markdown, JSON, YAML, and repo automation files to be formatted automatically by `lint-staged`.

Useful local quality commands:

```bash
npm run format:check
npx commitlint --from HEAD~1 --to HEAD --verbose
```

## Automated Releases

This repository uses a tracked-config release architecture for its single-skill
publish flow. `semantic-release` calculates the next version and GitHub
Release, then an exec hook prepares an exact publish tree under
`.work/release/publish/` for the destination repository.

- Releases run from pushes to `main` via [`.github/workflows/release.yml`](.github/workflows/release.yml).
- Version numbers are derived from Conventional Commit messages.
- `release/skill-release.config.json` is the tracked source of truth for
  destination defaults and published paths.
- The workflow is intentionally thin: checkout, `npm ci`, format check,
  destination preflight, `semantic-release`, destination commit message
  preparation, and external publish via `peaceiris/actions-gh-pages`.
- Source releases create the Git tag `vX.Y.Z` and a GitHub Release. The
  workflow does not commit release metadata back onto `main`.

The current release rules are:

- `feat` -> minor release
- `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `revert`
  -> patch release
- `chore(deps)` -> patch release
- `plan`, `spec`, and `tasks` scopes do not release
- `BREAKING CHANGE` footer or `!` marker -> major release

For a local dry run:

```bash
npm ci
GITHUB_TOKEN=github_pat_or_actions_token npm run release:dry-run
```

The dry run previews the next version and release notes without mutating source
or destination repositories. Because `@semantic-release/github` participates in
the pipeline, local dry runs need `GITHUB_TOKEN` or `GH_TOKEN`.

### Destination Repository Publication

Destination resolution follows this precedence:

1. `workflow_dispatch` input `destination_repository`
2. GitHub Actions variable `SKILL_RELEASE_DESTINATION_REPOSITORY`
3. GitHub Actions secret `SKILL_RELEASE_DESTINATION_REPOSITORY`
4. `release/skill-release.config.json`

Required runtime settings:

- `SKILL_RELEASE_DESTINATION_REPOSITORY`: destination repository in `owner/name`
  form, unless tracked directly in `release/skill-release.config.json`
- `DESTINATION_REPOSITORY_TOKEN`: secret with write access to the destination
  repository contents

The prepared destination mirror contains the single-skill consumer bundle at
the destination repository root:

- `SKILL.md`
- `README.md`
- `constitution.md`
- `instructions/`
- `templates/`
- `CHANGELOG.md`
- `.release-manifest.json`

Internal planning artifacts such as `specs/`, `.specify/`, `AGENTS.md`, and
other repository-only files are intentionally excluded.

The destination repository is now published as an exact mirrored tree through
`peaceiris/actions-gh-pages`. It no longer creates a matching destination tag
or destination GitHub Release.

### Runbook

The supported local rehearsal, real release path, exact-mirror checks, and
recovery steps are documented in
[`docs/release/skill-release-runbook.md`](docs/release/skill-release-runbook.md).

If `main` is branch-protected, make sure GitHub Actions is allowed to push the
release tag, or replace `GITHUB_TOKEN` with a PAT that has write access.

## Repository Layout

```text
.
├── .github/workflows/
├── .husky/
├── .releaserc.json
├── .prettierrc.json
├── .prettierignore
├── .lintstagedrc.json
├── .commitlintrc.cjs
├── docs/release/
├── release/
├── SKILL.md
├── README.md
├── constitution.md
├── scripts/
├── instructions/
└── templates/
```
