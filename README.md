<p align="center">
  <img src="assets/hero-banner.svg" alt="Schema Illustrator Studio — Multi-Format Schema Parser, Interactive ERD Engine & Transpiler" width="100%" />
</p>

<h1 align="center">Schema Illustrator Studio</h1>

<p align="center">Parse SQL DDL, JSON Schema, OpenAPI, TypeScript, and GraphQL SDL into one AST, then render, measure, diff, seed, and transpile it.</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License: MIT" />
  <img src="https://img.shields.io/badge/python-%3E%3D3.9-blue?style=flat-square" alt="Python >= 3.9" />
  <img src="https://img.shields.io/badge/version-2.5.0-informational?style=flat-square" alt="Version 2.5.0" />
  <img src="https://img.shields.io/badge/deps-0_external-lightgrey?style=flat-square" alt="Zero external Python runtime packages" />
</p>

| Loopback | Runtime | MCP tools | CLI subcommands |
| :--- | :--- | :--- | :--- |
| `http://127.0.0.1:8099` | 0 external Python packages (stdlib only) | 8 over stdio JSON-RPC 2.0 | 12 (`parse` … `mock`) |

## 30-Second Quickstart

```bash
git clone https://github.com/1nc0gn30/schema-illustrator-studio.git
cd schema-illustrator-studio
python3 -m pip install -e ".[dev]"

# Start the loopback web workstation on http://127.0.0.1:8099
schema-illustrator-studio serve --host 127.0.0.1 --port 8099 --no-open
```

Run from a source checkout without installing:

```bash
PYTHONPATH=src python3 -m schema_illustrator_studio.cli serve --port 8099 --no-open
```

ZothOS v3.4.0 workstations (`/usr/local/bin/schema-illustrator`):

```bash
schema-illustrator samples --list
schema-illustrator web       # Starts http://127.0.0.1:8099
schema-illustrator desktop   # Launches the Electron workstation shell
```

Node launcher equivalents (`bin/schema-illustrator.js`):

```bash
node bin/schema-illustrator.js web   # Python CLI serve on port 8099 (env PORT honored)
node bin/schema-illustrator.js app   # Electron shell, falls back to web UI
```

## What It Does

`schema-illustrator-studio` parses database and API schema definitions into a canonical entity-relationship AST, renders SVG and Mermaid `erDiagram` graphs, evaluates relational complexity and normalization metrics, computes differential migrations (`ALTER TABLE` / breaking-change drift), generates referentially consistent mock seed data, and transpiles models across SQL DDL, JSON Schema, TypeScript, Python Pydantic v2, and GraphQL SDL.

Inputs: SQL DDL, JSON Schema, OpenAPI, TypeScript, GraphQL SDL, Mermaid `erDiagram`. Outputs: SVG ERD, ASCII layout, Mermaid `erDiagram`, TypeScript, Pydantic v2, SQL DDL, GraphQL SDL, JSON Schema, JSON/SQL/CSV seed rows, SQL migration DDL.

The browser workstation (`serve`) follows Google Material 3 patterns. Machine access uses the Model Context Protocol (MCP) server over stdio (JSON-RPC 2.0).

```mermaid
flowchart LR
    IN["SQL DDL / JSON Schema / OpenAPI / TS / GraphQL SDL"] --> P["parsers/unified.py → AST (models.py)"]
    P --> T["transpilers/* → TS / Pydantic v2 / SQL / GraphQL / JSON Schema"]
    P --> E["diagram_engine.py → SVG / ASCII + /api/mermaid"]
    P --> M["metrics.py → counts / depth / FK density"]
    P --> D["diff_engine.py → drift + migration DDL"]
    P --> G["mock_generator.py → JSON / SQL INSERT / CSV"]
    P --> S["serve (ui_server.py :8099) / mcp (mcp_server.py, 8 tools)"]
```

## Overview

- **Dossier**: [Zoth Studio v2 entry](https://zoth.nullai.tech/tools/schema-illustrator-studio)
- **Default Loopback Endpoint**: `http://127.0.0.1:8099`
- **Runtime Dependencies**: Zero external Python runtime packages (100% Python `stdlib`)
- **Entry points**: `schema-illustrator` and `schema-illustrator-studio` (`pyproject.toml [project.scripts]` → `schema_illustrator_studio.cli:main`); standalone launcher `server.py` (`--host 127.0.0.1 --port 8099`)
- **License**: MIT (free and open-source)

## CLI Reference

Installed entrypoints: `schema-illustrator` and `schema-illustrator-studio`.

| Command | Usage | Result |
| :--- | :--- | :--- |
| `samples` | `schema-illustrator-studio samples -n ecommerce -o ecommerce.sql` | Write a built-in template (`ecommerce`, `auth`, `social`, `saas`) |
| `parse` | `schema-illustrator-studio parse ecommerce.sql` | Canonical AST JSON on stdout |
| `transpile` | `schema-illustrator-studio transpile ecommerce.sql -t pydantic` | Emit `typescript`, `pydantic`, `sql`, `graphql`, `json-schema`, `mermaid` |
| `erd` | `schema-illustrator-studio erd ecommerce.sql -o erd.svg` | SVG ERD file or ASCII table |
| `mermaid` | `schema-illustrator-studio mermaid ecommerce.sql` | Mermaid `erDiagram` text |
| `metrics` | `schema-illustrator-studio metrics ecommerce.sql` | Entity/field/relation counts, graph depth, complexity score |
| `diff` | `schema-illustrator-studio diff v1.sql v2.sql` | Breaking changes + SQL migration steps |
| `mock` | `schema-illustrator-studio mock ecommerce.sql --rows 10 --format sql` | `json`, `sql`, or `csv` rows in topological order |
| `serve` | `schema-illustrator-studio serve --host 127.0.0.1 --port 8099 --no-open` | Web workstation on `http://127.0.0.1:8099` (aliases: `ui`, `web`) |
| `mcp` | `schema-illustrator-studio mcp` | Model Context Protocol server over stdio |
| `doctor` | `schema-illustrator-studio doctor` | Runtime health + parser/transpiler capability report |
| `test` | `schema-illustrator-studio test` | Internal self-verification run |

Further examples:

```bash
# View CLI flags
schema-illustrator-studio --help

# Transpile SQL DDL into TypeScript interfaces
schema-illustrator-studio transpile ecommerce.sql -t typescript

# Render an SVG ERD diagram or Mermaid erDiagram syntax
schema-illustrator-studio erd ecommerce.sql -o erd.svg
schema-illustrator-studio mermaid ecommerce.sql

# Generate referentially consistent mock seed data (json, sql, csv)
schema-illustrator-studio mock ecommerce.sql --rows 10 --format sql

# Run system diagnostics or internal self-test
schema-illustrator-studio doctor
schema-illustrator-studio test

# Launch the stdio MCP server
schema-illustrator-studio mcp
```

### Model Context Protocol (MCP) Tools

Wire-up (`schema-illustrator-studio mcp` over stdio):

```json
{
  "mcpServers": {
    "schema-illustrator-studio": {
      "command": "schema-illustrator-studio",
      "args": ["mcp"]
    }
  }
}
```

| MCP Tool | Description |
| :--- | :--- |
| `schema_parse` | Parse SQL DDL, JSON Schema, OpenAPI, TypeScript, or GraphQL into a normalized entity AST |
| `schema_transpile` | Transpile any supported schema into TypeScript, Pydantic v2, SQL, GraphQL, JSON Schema, or Mermaid |
| `schema_export_erd` | Render an SVG entity-relationship diagram or terminal ASCII layout |
| `schema_metrics` | Compute entity/field/relation counts, graph depth, and complexity score |
| `schema_diff` | Compare base and target schemas, highlight breaking changes, and emit SQL migration steps |
| `schema_generate_mock_data` | Synthesize referentially valid JSON, SQL `INSERT`, or CSV records in topological order |
| `schema_sample_templates` | Retrieve built-in reference schemas (`ecommerce`, `auth`, `social`, `saas`) |
| `schema_diagnostics` | Return host runtime health and supported parser/transpiler capabilities |

## HTTP API Reference

When running on `http://127.0.0.1:8099` (see `src/schema_illustrator_studio/ui_server.py`):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health`, `/api/health`, `/api/stats`, `/api/diagnostics` | Service health status and supported formats |
| `GET` | `/api/samples` | Built-in schema templates (`ecommerce`, `auth`, `social`, `saas`) |
| `POST` | `/api/parse` | Parse input schema string into canonical AST JSON |
| `POST` | `/api/transpile` | Transpile schema to target format (`typescript`, `pydantic`, `sql`, `graphql`, `json-schema`, `mermaid`) |
| `POST` | `/api/erd` | Generate standalone SVG or ASCII entity-relationship diagram |
| `POST` | `/api/mermaid` | Generate Mermaid `erDiagram` definition |
| `POST` | `/api/metrics` | Compute relational complexity and structural telemetry |
| `POST` | `/api/diff` | Differential comparison between `base_schema` and `target_schema` |
| `POST` | `/api/mock` | Generate synthetic relational dataset (`rows`, `output_format`, `seed`) |

## Testing & Verification

```bash
# Execute the pytest test suite
python3 -m pytest -q

# Run internal CLI self-verification
schema-illustrator-studio test

# UI check (package.json test:ui)
python3 scripts/verify_ui.py

# Serve the static public dir (package.json serve script)
python3 -m http.server 8099 --directory public

# Scan repository with gitleaks
gitleaks detect --source . --no-banner --redact
```

<details>
<summary>Repository layout (from disk)</summary>

```text
.
├── assets/hero-banner.svg       # Hero banner used at the top of this file
├── bin/schema-illustrator.js    # Node launcher (web → serve :8099, app/desktop → Electron, else Python CLI)
├── bin/schema-illustrator-studio-tui
├── server.py                    # Standalone launcher (defaults 127.0.0.1:8099)
├── electron/main.cjs            # Desktop shell (package.json main)
├── public/                      # Static web assets (index.html, schema_share.js, wave*.css)
├── scripts/verify_ui.py         # UI check (npm run test:ui)
├── src/schema_illustrator_studio/
│   ├── cli.py                   # CLI entrypoint (12 subcommands + --help)
│   ├── ui_server.py             # Loopback HTTP API (127.0.0.1:8099, /api/* routes)
│   ├── mcp_server.py            # MCP server, 8 tools over stdio JSON-RPC 2.0
│   ├── models.py                # Canonical AST types
│   ├── parsers/                 # sql_ddl, json_schema, typescript, graphql, mermaid, unified
│   ├── transpilers/             # sql_gen, json_schema_gen, ts_gen, pydantic_gen, graphql_gen
│   ├── diagram_engine.py        # SVG ERD + ASCII layout
│   ├── metrics.py               # Graph telemetry, FK fan-in/out, normalization scoring
│   ├── diff_engine.py           # Drift analysis + migration DDL
│   ├── mock_generator.py        # JSON / SQL INSERT / CSV synthesis
│   └── compat.py                # Compatibility helpers
└── tests/                       # pytest suite (test_cli, test_parsers, test_ui_server, …)
```

</details>

## Support

Schema Illustrator Studio is free and open-source software with no paywalls. Optional community support:

- [Buy Us a Coffee via Stripe](https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X)
- **Solana Tip Address**: `GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK`

## License & Attribution

MIT License — Engineered by **Neal Frazier Tech (`@1nc0gn30`) • NullAI Platform** ([https://nullai.tech](https://nullai.tech)) • [GitHub Repository](https://github.com/1nc0gn30/schema-illustrator-studio). See [LICENSE](LICENSE) for full text.
