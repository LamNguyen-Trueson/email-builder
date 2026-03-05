<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useEmailStore } from '../../stores/emailStore'
import type {
  EmailBlock,
  TextBlock,
  ImageBlock,
  GifBlock,
  ButtonBlock,
  DividerBlock,
  SpacerBlock,
  ListBlock,
  TableBlock,
  VideoBlock,
  RowBlock,
} from '../../types/emailSchema'

const emailStore = useEmailStore()
const { selectedBlock } = storeToRefs(emailStore)

function updateProps<T extends EmailBlock>(
  blockId: string,
  props: Partial<T['props']>
) {
  emailStore.updateBlockProps(blockId, props)
}

function normalizePercentWidth(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (trimmed.endsWith('%')) return trimmed
  const asNumber = Number(trimmed)
  return Number.isNaN(asNumber) ? trimmed : `${asNumber}%`
}

function updateRowColumnWidth(rowId: string, colIdx: number, width: string) {
  const nextWidth = normalizePercentWidth(width)
  emailStore.updateRowColumnWidth(rowId, colIdx, nextWidth)
}

const selectedListBlock = computed<ListBlock | null>(() =>
  selectedBlock.value?.block.type === 'list'
    ? (selectedBlock.value.block as ListBlock)
    : null
)

const selectedTableBlock = computed<TableBlock | null>(() =>
  selectedBlock.value?.block.type === 'table'
    ? (selectedBlock.value.block as TableBlock)
    : null
)

function onListItemChange(index: number, value: string) {
  const listBlock = selectedListBlock.value
  if (!listBlock) return
  const items = [...listBlock.props.items]
  items[index] = value
  updateProps<ListBlock>(listBlock.id, { items })
}

function addListItem(afterIndex?: number) {
  const listBlock = selectedListBlock.value
  if (!listBlock) return
  const items = [...listBlock.props.items]
  if (afterIndex === undefined || afterIndex < 0 || afterIndex >= items.length) {
    items.push('')
  } else {
    items.splice(afterIndex + 1, 0, '')
  }
  updateProps<ListBlock>(listBlock.id, { items })
}

function removeListItem(index: number) {
  const listBlock = selectedListBlock.value
  if (!listBlock) return
  const nextItems = listBlock.props.items.filter((_, i) => i !== index)
  updateProps<ListBlock>(listBlock.id, { items: nextItems.length ? nextItems : [''] })
}

function getNormalizedTableRows(table: TableBlock): string[][] {
  const colCount = Math.max(1, table.props.columns || 1)
  const sourceRows = table.props.rows.length ? table.props.rows : [['']]
  return sourceRows.map((row) => {
    const next = [...row]
    while (next.length < colCount) next.push('')
    return next.slice(0, colCount)
  })
}

function updateTableColumns(value: number) {
  const tableBlock = selectedTableBlock.value
  if (!tableBlock) return
  const columns = Math.max(1, Math.floor(value) || 1)
  const rows = getNormalizedTableRows(tableBlock).map((row) => {
    const next = [...row]
    while (next.length < columns) next.push('')
    return next.slice(0, columns)
  })
  updateProps<TableBlock>(tableBlock.id, { columns, rows })
}

function updateTableCell(rowIndex: number, colIndex: number, value: string) {
  const tableBlock = selectedTableBlock.value
  if (!tableBlock) return
  const rows = getNormalizedTableRows(tableBlock).map((row) => [...row])
  if (!rows[rowIndex]) return
  rows[rowIndex][colIndex] = value
  updateProps<TableBlock>(tableBlock.id, { rows })
}

function addTableRow(afterIndex?: number) {
  const tableBlock = selectedTableBlock.value
  if (!tableBlock) return
  const columns = Math.max(1, tableBlock.props.columns || 1)
  const newRow = Array.from({ length: columns }, () => '')
  const rows = getNormalizedTableRows(tableBlock).map((row) => [...row])
  if (afterIndex === undefined || afterIndex < 0 || afterIndex >= rows.length) {
    rows.push(newRow)
  } else {
    rows.splice(afterIndex + 1, 0, newRow)
  }
  updateProps<TableBlock>(tableBlock.id, { rows })
}

function removeTableRow(rowIndex: number) {
  const tableBlock = selectedTableBlock.value
  if (!tableBlock) return
  const rows = getNormalizedTableRows(tableBlock).filter((_, idx) => idx !== rowIndex)
  updateProps<TableBlock>(tableBlock.id, { rows: rows.length ? rows : [['']] })
}

function onTableCellKeydown(event: KeyboardEvent, rowIndex: number) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    addTableRow(rowIndex)
  }
}
</script>

<template>
  <div class="property-inspector">
    <h3 class="inspector-title">Properties</h3>
    <div v-if="!selectedBlock" class="inspector-empty">
      Select a block to edit its properties
    </div>
    <template v-else>
      <div class="inspector-actions">
        <button
          type="button"
          class="btn-delete"
          @click="emailStore.removeBlock(selectedBlock.block.id); emailStore.setSelectedBlock(null)"
        >
          Delete block
        </button>
      </div>
      <!-- Text -->
      <div
        v-if="selectedBlock.block.type === 'text'"
        class="inspector-section"
      >
        <label>Content</label>
        <textarea
          :value="(selectedBlock.block as TextBlock).props.content"
          rows="3"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              content: ($event.target as HTMLTextAreaElement).value,
            })
          "
        />
        <label>Font size</label>
        <input
          type="text"
          :value="(selectedBlock.block as TextBlock).props.fontSize"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              fontSize: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Font family</label>
        <input
          type="text"
          :value="(selectedBlock.block as TextBlock).props.fontFamily"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              fontFamily: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Color</label>
        <input
          type="color"
          :value="(selectedBlock.block as TextBlock).props.color"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              color: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <input
          type="text"
          :value="(selectedBlock.block as TextBlock).props.color"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              color: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Alignment</label>
        <select
          :value="(selectedBlock.block as TextBlock).props.textAlign"
          @change="
            updateProps<TextBlock>(selectedBlock.block.id, {
              textAlign: ($event.target as HTMLSelectElement).value as 'left' | 'center' | 'right',
            })
          "
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
        <label>Line height</label>
        <input
          type="text"
          :value="(selectedBlock.block as TextBlock).props.lineHeight"
          @input="
            updateProps<TextBlock>(selectedBlock.block.id, {
              lineHeight: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Image -->
      <div
        v-else-if="selectedBlock.block.type === 'image'"
        class="inspector-section"
      >
        <label>Image URL</label>
        <input
          type="url"
          :value="(selectedBlock.block as ImageBlock).props.src"
          @input="
            updateProps<ImageBlock>(selectedBlock.block.id, {
              src: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Width</label>
        <input
          type="text"
          :value="(selectedBlock.block as ImageBlock).props.width"
          @input="
            updateProps<ImageBlock>(selectedBlock.block.id, {
              width: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Height</label>
        <input
          type="text"
          :value="(selectedBlock.block as ImageBlock).props.height"
          @input="
            updateProps<ImageBlock>(selectedBlock.block.id, {
              height: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Alignment</label>
        <select
          :value="(selectedBlock.block as ImageBlock).props.alignment"
          @change="
            updateProps<ImageBlock>(selectedBlock.block.id, {
              alignment: ($event.target as HTMLSelectElement).value as 'left' | 'center' | 'right',
            })
          "
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
        <label>Padding</label>
        <input
          type="text"
          :value="(selectedBlock.block as ImageBlock).props.padding"
          @input="
            updateProps<ImageBlock>(selectedBlock.block.id, {
              padding: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- GIF -->
      <div
        v-else-if="selectedBlock.block.type === 'gif'"
        class="inspector-section"
      >
        <label>GIF URL</label>
        <input
          type="url"
          :value="(selectedBlock.block as GifBlock).props.src"
          @input="
            updateProps<GifBlock>(selectedBlock.block.id, {
              src: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Width</label>
        <input
          type="text"
          :value="(selectedBlock.block as GifBlock).props.width"
          @input="
            updateProps<GifBlock>(selectedBlock.block.id, {
              width: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Height</label>
        <input
          type="text"
          :value="(selectedBlock.block as GifBlock).props.height"
          @input="
            updateProps<GifBlock>(selectedBlock.block.id, {
              height: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Button -->
      <div
        v-else-if="selectedBlock.block.type === 'button'"
        class="inspector-section"
      >
        <label>Text</label>
        <input
          type="text"
          :value="(selectedBlock.block as ButtonBlock).props.text"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              text: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>URL</label>
        <input
          type="url"
          :value="(selectedBlock.block as ButtonBlock).props.url"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              url: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Background color</label>
        <input
          type="color"
          :value="(selectedBlock.block as ButtonBlock).props.backgroundColor"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              backgroundColor: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Text color</label>
        <input
          type="color"
          :value="(selectedBlock.block as ButtonBlock).props.textColor"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              textColor: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Border radius</label>
        <input
          type="text"
          :value="(selectedBlock.block as ButtonBlock).props.borderRadius"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              borderRadius: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Padding</label>
        <input
          type="text"
          :value="(selectedBlock.block as ButtonBlock).props.padding"
          @input="
            updateProps<ButtonBlock>(selectedBlock.block.id, {
              padding: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Divider -->
      <div
        v-else-if="selectedBlock.block.type === 'divider'"
        class="inspector-section"
      >
        <label>Color</label>
        <input
          type="color"
          :value="(selectedBlock.block as DividerBlock).props.color"
          @input="
            updateProps<DividerBlock>(selectedBlock.block.id, {
              color: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Thickness</label>
        <input
          type="text"
          :value="(selectedBlock.block as DividerBlock).props.thickness"
          @input="
            updateProps<DividerBlock>(selectedBlock.block.id, {
              thickness: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Spacer -->
      <div
        v-else-if="selectedBlock.block.type === 'spacer'"
        class="inspector-section"
      >
        <label>Height</label>
        <input
          type="text"
          :value="(selectedBlock.block as SpacerBlock).props.height"
          @input="
            updateProps<SpacerBlock>(selectedBlock.block.id, {
              height: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- List -->
      <div
        v-else-if="selectedBlock.block.type === 'list'"
        class="inspector-section"
      >
        <label>Items</label>
        <div class="list-item-editor">
          <div
            v-for="(item, idx) in (selectedBlock.block as ListBlock).props.items"
            :key="`list-item-${selectedBlock.block.id}-${idx}`"
            class="list-item-row"
          >
            <input
              type="text"
              :value="item"
              placeholder="List item"
              @input="onListItemChange(idx, ($event.target as HTMLInputElement).value)"
              @keydown.enter.prevent="addListItem(idx)"
            />
            <button
              type="button"
              class="btn-inline"
              title="Remove item"
              @click="removeListItem(idx)"
            >
              -
            </button>
          </div>
          <button
            type="button"
            class="btn-inline btn-inline-add"
            @click="addListItem()"
          >
            + Add item
          </button>
        </div>
        <label>Text color</label>
        <input
          type="color"
          :value="(selectedBlock.block as ListBlock).props.color"
          @input="
            updateProps<ListBlock>(selectedBlock.block.id, {
              color: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Font size</label>
        <input
          type="text"
          :value="(selectedBlock.block as ListBlock).props.fontSize"
          @input="
            updateProps<ListBlock>(selectedBlock.block.id, {
              fontSize: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Table -->
      <div
        v-else-if="selectedBlock.block.type === 'table'"
        class="inspector-section"
      >
        <label>Column count</label>
        <input
          type="number"
          min="1"
          :value="(selectedBlock.block as TableBlock).props.columns"
          @input="updateTableColumns(Number(($event.target as HTMLInputElement).value) || 1)"
        />
        <label>Rows</label>
        <div class="table-editor">
          <div
            v-for="(row, rowIdx) in getNormalizedTableRows(selectedBlock.block as TableBlock)"
            :key="`table-row-${selectedBlock.block.id}-${rowIdx}`"
            class="table-row-editor"
          >
            <textarea
              v-for="(cell, cellIdx) in row"
              :key="`table-cell-${selectedBlock.block.id}-${rowIdx}-${cellIdx}`"
              rows="2"
              class="table-cell-input"
              :value="cell"
              :placeholder="`R${rowIdx + 1}C${cellIdx + 1}`"
              @input="updateTableCell(rowIdx, cellIdx, ($event.target as HTMLTextAreaElement).value)"
              @keydown="onTableCellKeydown($event, rowIdx)"
            />
            <button
              type="button"
              class="btn-inline"
              title="Remove row"
              @click="removeTableRow(rowIdx)"
            >
              -
            </button>
          </div>
          <button
            type="button"
            class="btn-inline btn-inline-add"
            @click="addTableRow()"
          >
            + Add row
          </button>
        </div>
        <label>Border</label>
        <input
          type="text"
          :value="(selectedBlock.block as TableBlock).props.border"
          @input="
            updateProps<TableBlock>(selectedBlock.block.id, {
              border: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Cell padding</label>
        <input
          type="text"
          :value="(selectedBlock.block as TableBlock).props.padding"
          @input="
            updateProps<TableBlock>(selectedBlock.block.id, {
              padding: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Background</label>
        <input
          type="text"
          :value="(selectedBlock.block as TableBlock).props.backgroundColor"
          @input="
            updateProps<TableBlock>(selectedBlock.block.id, {
              backgroundColor: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Video -->
      <div
        v-else-if="selectedBlock.block.type === 'video'"
        class="inspector-section"
      >
        <label>Video URL</label>
        <input
          type="url"
          :value="(selectedBlock.block as VideoBlock).props.videoUrl"
          @input="
            updateProps<VideoBlock>(selectedBlock.block.id, {
              videoUrl: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Thumbnail URL</label>
        <input
          type="url"
          :value="(selectedBlock.block as VideoBlock).props.thumbnail"
          @input="
            updateProps<VideoBlock>(selectedBlock.block.id, {
              thumbnail: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Width</label>
        <input
          type="text"
          :value="(selectedBlock.block as VideoBlock).props.width"
          @input="
            updateProps<VideoBlock>(selectedBlock.block.id, {
              width: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>

      <!-- Row -->
      <div
        v-else-if="selectedBlock.block.type === 'row'"
        class="inspector-section"
      >
        <label>Padding</label>
        <input
          type="text"
          :value="(selectedBlock.block as RowBlock).props.padding"
          @input="
            updateProps<RowBlock>(selectedBlock.block.id, {
              padding: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Background color</label>
        <input
          type="text"
          :value="(selectedBlock.block as RowBlock).props.backgroundColor"
          @input="
            updateProps<RowBlock>(selectedBlock.block.id, {
              backgroundColor: ($event.target as HTMLInputElement).value,
            })
          "
        />
        <label>Column widths</label>
        <div class="row-widths">
          <div
            v-for="(col, colIdx) in (selectedBlock.block as RowBlock).props.columns"
            :key="col.id"
            class="row-width-item"
          >
            <span>Col {{ colIdx + 1 }}</span>
            <input
              type="text"
              :value="col.width || ''"
              placeholder="e.g. 50%"
              @input="
                updateRowColumnWidth(
                  selectedBlock.block.id,
                  colIdx,
                  ($event.target as HTMLInputElement).value
                )
              "
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.property-inspector {
  padding: 16px;
  background: var(--sidebar-bg, #f8f9fa);
  height: 100%;
  overflow-y: auto;
}
.inspector-title {
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #1a1a1a);
}
.inspector-empty {
  color: var(--text-muted, #6b7280);
  font-size: 13px;
}
.inspector-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.inspector-section label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted, #6b7280);
}
.inspector-section input,
.inspector-section select,
.inspector-section textarea {
  padding: 8px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 13px;
}
.inspector-section input[type='color'] {
  height: 36px;
  padding: 2px;
  cursor: pointer;
}
.inspector-actions {
  margin-bottom: 16px;
}
.row-widths {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.row-width-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.row-width-item span {
  font-size: 12px;
  color: var(--text-muted, #6b7280);
  width: 44px;
}
.list-item-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.list-item-row {
  display: flex;
  gap: 8px;
}
.list-item-row input {
  flex: 1;
}
.table-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.table-row-editor {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)) auto;
  gap: 8px;
}
.table-cell-input {
  resize: vertical;
  min-height: 48px;
}
.btn-inline {
  border: 1px solid #d1d5db;
  background: #fff;
  border-radius: 6px;
  font-size: 12px;
  padding: 6px 10px;
  cursor: pointer;
}
.btn-inline:hover {
  border-color: #9ca3af;
}
.btn-inline-add {
  align-self: flex-start;
}
.btn-delete {
  padding: 6px 12px;
  font-size: 12px;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  cursor: pointer;
}
.btn-delete:hover {
  background: #fee2e2;
}
</style>
