# Email Builder

Drag-and-drop HTML email builder built with **Vue 3**, **Composition API**, **TypeScript**, **Vite**, and **Pinia**. Export produces table-based, inline-styled HTML for compatibility with Gmail, Outlook, and Apple Mail.

## Features

- **Left sidebar:** Component library (Text, Image, Button, Divider, Spacer, 1–4 column layouts). Drag blocks into the canvas.
- **Center:** Editor canvas with drop zones, reorderable body, and nested columns. Hover outlines and block selection.
- **Right sidebar:** Property inspector for the selected block (content, fonts, colors, alignment, padding, etc.). Changes update in real time.
- **Preview:** Toggle preview mode to see the email as rendered HTML in an iframe.
- **Export:** “Export HTML” opens a modal with the full email-safe HTML; copy to clipboard.

## Tech Stack

- Vue 3 (Composition API, `<script setup>`)
- TypeScript
- Vite
- Pinia
- vue-draggable-next (Sortable.js)

## Project structure

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for:

- Folder layout and responsibilities
- Data flow and JSON schema
- Email HTML constraints
- Ideas for performance and extensibility

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Recommendations

- **New block types:** Add a type and default props in `src/types/emailSchema.ts`, a Vue block component, a case in `BlockRenderer` and `PropertyInspector`, and a renderer in `src/utils/htmlRenderer.ts`.
- **Undo/redo:** Keep a history of `schema` snapshots in the store and replay on undo/redo.
- **Templates:** Save/load full `EmailSchema` via `emailStore.setSchema()`.
- **Large documents:** If the body gets very long, consider virtualizing the canvas list so only visible blocks are rendered.
