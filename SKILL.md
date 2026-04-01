---
name: rust-cli
description: Scaffold, validate, and extend Rust-based CLI Skills that follow the rust-cli constitution and shared runtime contract.
---

# rust-cli

A platform-agnostic Skill that enables any LLM Agent to scaffold, validate, and extend CLI Skill projects compliant with the rust-cli constitution v1.2.0.

## What This Skill Does

This Skill is a document package — not a compiled program. It provides:

1. **Operation instructions** that tell you (the Agent) exactly how to perform each operation step-by-step.
2. **Template files** (`.tpl`) containing Rust source code with placeholder tokens that you expand during scaffolding.
3. **A constitution reference** defining the engineering standards all generated CLI Skills must follow.

You read the instructions, follow the steps, and produce working CLI Skill projects for the user.

The generated projects produced from this package now share a stronger runtime
contract:

- `--help` remains plain-text only, while structured help is exposed through a
  `help` subcommand
- one-shot structured output stays YAML-first with `--format yaml|json|toml`
- generated CLIs document and expose user-scoped runtime directories plus an
  inspectable `Active Context`
- optional REPL mode remains human-oriented, with plain-text REPL help,
  history, completion, and documented structured-result behavior when
  supported

## Available Operations

### 1. Scaffold a New CLI Skill — `new`

**Instruction**: [instructions/new.md](instructions/new.md)

Create a complete, constitution-compliant CLI Skill project from templates. The generated project compiles, passes linting, and passes formatting with zero manual fixes.

**When to use**: The user asks you to create a new CLI Skill (e.g., "create a CLI Skill called search-web").

**What you need from the user**: A skill name (kebab-case). You generate the description yourself based on the user's request context.

### 2. Validate an Existing CLI Skill — `validate`

**Instruction**: [instructions/validate.md](instructions/validate.md)

Check an existing CLI Skill project against the constitution and produce a structured compliance report directly in the conversation.

The validation workflow now also checks help channels, structured-error shape,
runtime-directory documentation, Active Context behavior, and REPL contract
surfaces when those capabilities are present.

**When to use**: The user asks you to check or validate a CLI Skill project (e.g., "validate the search-web project").

**What you need from the user**: The path to the project directory.

### 3. Add a Feature — `add-feature`

**Instruction**: [instructions/add-feature.md](instructions/add-feature.md)

Add streaming output support (`--stream` flag) or REPL mode (`--repl` flag) to
an existing CLI Skill project using constitution-compliant templates.

Feature additions must preserve the shared runtime contract, including the
structured `help` subcommand, plain-text `--help`, user-scoped runtime
directories, and `Active Context` semantics already present in the scaffold.

**When to use**: The user asks you to add streaming or REPL support to an existing Skill (e.g., "add streaming to search-web").

**What you need from the user**: Which feature to add (`stream` or `repl`) and the project path.

## Constitution Reference

**File**: [constitution.md](constitution.md)

The constitution defines six Core Principles (CLI-First, Skill Contract, Text I/O Protocol, Composability, Simplicity, Rust Implementation) and Skill Structure Standards that all generated projects must follow.

Consult the constitution when:

- You need to make a decision not covered by the operation instructions.
- You need to resolve ambiguity about what "compliant" means.
- The user asks about Skill engineering standards.

Do NOT modify `constitution.md`.

## Template Files

All templates are in the [templates/](templates/) directory with `.tpl` extension. Templates use `{{TOKEN_NAME}}` placeholder syntax (double-curly braces, SCREAMING_SNAKE_CASE). You replace these tokens with actual values during scaffolding.

### Core Templates (used by `new`)

| Template          | Generates                   | Purpose                                                     |
| ----------------- | --------------------------- | ----------------------------------------------------------- |
| `Cargo.toml.tpl`  | `{skill}/Cargo.toml`        | Rust package manifest with all required dependencies        |
| `main.rs.tpl`     | `{skill}/src/main.rs`       | CLI entrypoint with clap, format dispatch                   |
| `lib.rs.tpl`      | `{skill}/src/lib.rs`        | Core logic and multi-format serialization                   |
| `help.rs.tpl`     | `{skill}/src/help.rs`       | Shared plain-text and structured help metadata/rendering    |
| `context.rs.tpl`  | `{skill}/src/context.rs`    | Runtime directory resolution and Active Context persistence |
| `SKILL.md.tpl`    | `{skill}/SKILL.md`          | Agent integration contract for the generated project        |
| `cli_test.rs.tpl` | `{skill}/tests/cli_test.rs` | CLI integration tests                                       |
| `README.md.tpl`   | `{skill}/README.md`         | Human-facing documentation                                  |

### Feature Templates (used by `add-feature`)

| Template        | Generates               | Purpose                                          |
| --------------- | ----------------------- | ------------------------------------------------ |
| `stream.rs.tpl` | `{skill}/src/stream.rs` | Streaming output module (YAML multi-doc, NDJSON) |
| `repl.rs.tpl`   | `{skill}/src/repl.rs`   | REPL mode module                                 |

## Important Notes

- This Skill is **platform-agnostic**. It does not depend on any specific Agent platform (Claude Code, Cursor, etc.). Any Agent that can read files and write files can use it.
- The Skill itself contains **no executable code**. You (the Agent) are the executor.
- Generated projects require a **Rust toolchain** on the host machine for compilation. The Skill does not compile anything — you generate the source files and the user runs `cargo build`.
