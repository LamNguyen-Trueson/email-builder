# Email Builder – Architecture

## Overview

Vue 3 + TypeScript drag-and-drop HTML email builder with three panels: **Component Library** (left), **Editor Canvas** (center), **Property Inspector** (right). The app uses a JSON schema for the email structure and exports table-based, inline-styled HTML for email client compatibility.

## Tech Stack

- **Vue 3** (Composition API, `<script setup>`)
- **TypeScript**
- **Vite**
- **Pinia** (state)
- **vue-draggable-next** (Sortable.js for Vue 3)

## Project Structure

```
src/
├── components/
│   ├── editor/           # Editor UI
│   │   ├── ComponentLibrary.vue   # Left sidebar – draggable block list
│   │   └── EditorCanvas.vue        # Center – drop zone + body list
│   ├── blocks/           # Block components (preview + structure)
│   │   ├── BlockRenderer.vue       # Dispatches by block type
│   │   ├── BlockText.vue
│   │   ├── BlockImage.vue
│   │   ├── BlockButton.vue
│   │   ├── BlockDivider.vue
│   │   ├── BlockSpacer.vue
│   │   └── BlockRow.vue            # Multi-column layout
│   └── inspector/
│       └── PropertyInspector.vue   # Right sidebar – props for selected block
├── stores/
│   └── emailStore.ts     # Pinia store: schema, selection, CRUD, reorder
├── types/
│   └── emailSchema.ts    # Block types, default props, factory helpers
└── utils/
    └── htmlRenderer.ts   # generateEmailHTML(schema) → email-safe HTML
```

## Data Flow

1. **Schema**  
   Single source of truth: `emailStore.schema` (ref) with `body: EmailBlock[]`. Rows contain `columns[]`, each with `components: EmailBlock[]`.

2. **Drag from library**  
   Sidebar sets `dataTransfer` to `{ source: 'library', type: 'text' }` (or other type). Canvas/column drop handlers call `emailStore.createBlock(type)` and `addBlockToBody` / `addBlockToColumn`.

3. **Reorder**  
   `VueDraggableNext` is bound to `schema.body` (and to each row’s `column.components`). Sortable mutates these arrays in place, so the store stays in sync.

4. **Selection**  
   `selectedBlockId` and optional `selectedColumnPath` in the store. Inspector reads `selectedBlock` (computed from schema + selected id) and calls `updateBlockProps(blockId, props)` for edits.

5. **Export**  
   `generateEmailHTML(store.schema)` in `htmlRenderer.ts` walks the schema and outputs table-based HTML with inline styles.

## JSON Schema Shape

- **Root:** `{ body: EmailBlock[] }`
- **Blocks:** each has `id`, `type`, and `props`.
- **Row:** `type: 'row'`, `props.columns: { id, width?, components: EmailBlock[] }[]`
- **Content blocks:** `text`, `image`, `button`, `divider`, `spacer` with type-specific `props`.

See `src/types/emailSchema.ts` for full types and default props.

## Email HTML Constraints

- Table-based layout; no flex/grid in the sent HTML.
- Inline styles only (no external stylesheets for layout).
- Images: absolute URLs; width/height where needed.
- Outlook-friendly: no CSS that Outlook ignores; structure works with VML fallbacks where applicable.

## Performance & Extensibility

- **Blocks:** Add a new block by defining a type and props in `emailSchema.ts`, a component in `blocks/`, a case in `BlockRenderer` and `PropertyInspector`, and a renderer in `htmlRenderer.ts`.
- **Large emails:** Consider virtualizing the body list (e.g. only render visible blocks) if body length grows large.
- **Undo/redo:** Persist snapshots of `schema` (e.g. `JSON.parse(JSON.stringify(schema))`) on each change and maintain a stack in the store.
- **Templates:** Store full `EmailSchema` objects and call `emailStore.setSchema(template)` to load them.
