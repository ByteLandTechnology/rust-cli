# {{SKILL_NAME}}

{{DESCRIPTION}}.

## Build

```sh
cargo build --release
```

The compiled binary will be at `target/release/{{SKILL_NAME}}`.

## Runtime Conventions

This scaffold follows the shared create-cli-skill runtime contract:

- `--help` stays plain text only
- `help` returns structured help in YAML, JSON, or TOML
- runtime directories are separated into `config`, `data`, `state`, `cache`,
  and optional `logs`
- `Active Context` is inspectable and can be persisted or overridden per
  invocation

## Commands

### Plain-text Help

Top-level invocation and non-leaf invocation automatically print plain-text
help and exit `0`:

```sh
./{{SKILL_NAME}}
./{{SKILL_NAME}} context
```

### Structured Help

```sh
./{{SKILL_NAME}} help run
./{{SKILL_NAME}} help context use --format json
```

### Runtime Directories

```sh
./{{SKILL_NAME}} paths
./{{SKILL_NAME}} paths --log-enabled
```

### Active Context

```sh
./{{SKILL_NAME}} context show
./{{SKILL_NAME}} context use --selector workspace=demo --selector provider=staging
```

### Run Command

Default YAML output:

```sh
./{{SKILL_NAME}} run demo-input
```

JSON output:

```sh
./{{SKILL_NAME}} run demo-input --format json
```

Per-invocation context override:

```sh
./{{SKILL_NAME}} run demo-input --selector provider=preview
```

### Optional Features

Streaming and REPL support are not enabled in the default scaffold, but they
can be added later with this Skill package's `add-feature` workflow. When REPL
is enabled, REPL help remains plain text only and the default session view
prioritizes readability over raw YAML.

## Development

Run tests:

```sh
cargo test
```

Lint:

```sh
cargo clippy -- -D warnings
```

Format check:

```sh
cargo fmt --check
```

## Author

{{AUTHOR}}

---

*Generated: {{CURRENT_DATE}}*
