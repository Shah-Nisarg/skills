---
name: mermaid-to-excalidraw
description: Draw editable Excalidraw diagrams from a feature, codebase, or Mermaid source. Use for architecture, request flows, sequences, state machines, classes and ER diagrams, including AWS service icons.
---

# Mermaid to Excalidraw

Start with the question the picture should answer. Read relevant code or design notes when describing an existing system. Distinguish proposed services and behaviour from what exists.

## Write the source

Keep a plain UTF-8 `.mmd` file beside the requested output. Use a flowchart for responsibilities and branches, a sequence for who sends what and when, or a state, class or ER diagram for its corresponding model. Split independent questions into separate views when that makes the labels easier to follow. Keep node IDs stable and change relationships in Mermaid. Let the converter place boxes and route arrows.

For AWS architecture, pass `--aws`. Use rectangular nodes with service names as the whole label. The renderer matches AWS names in Iconify's SVG Logos collection ignoring case, whitespace, hyphens and an optional AWS or Amazon prefix. Put responsibilities on edges or in subgraphs. Check the reported matches for ambiguous names such as Batch. Leave unsupported services as text.

```mermaid
flowchart LR
  client[App] -->|POST /jobs| api[API Gateway]
  api --> worker[AWS Lambda]
  worker -->|Store job| db[DynamoDB]
```

## Render locally

Use Node.js 22 or newer, npm and Google Chrome. For another Chromium executable set `CHROME_PATH` to its absolute path. In Claude Code use the skill directory below. In other hosts resolve it from this file's location. Run from the user's project so relative diagram paths stay there.

```sh
renderer="${CLAUDE_SKILL_DIR}/scripts"
# Install once per skill version if dependencies are absent.
npm ci --prefix "$renderer" --ignore-scripts --no-audit --no-fund
node "$renderer/render.cjs" docs/jobs.mmd --aws
```

Omit `--aws` for ordinary diagrams. Installation downloads locked packages. Rendering uses local dependencies and blocks external page requests. No Excalidraw server or MCP connection is needed.

The command writes sibling `.excalidraw` and `.png` files. Use `--force` only for your own disposable renders or when replacement is intended. Regeneration loses manual canvas edits. For a hand-edited scene, preserve the original and use a new basename. An image-only conversion fails so that a flattened diagram cannot silently replace editable output.

## Review and deliver

Open the PNG. Trace one real path through the arrows and verify labels, branch direction, readability, icon placement and omissions. Shorten labels, switch LR and TD, or split the view and rerender if needed. Sequence messages may lack endpoint bindings when moved in Excalidraw. Use the source for structural revisions.

Return the editable file, source and preview together. State any material assumptions and any rendering limitations that affected the result.
