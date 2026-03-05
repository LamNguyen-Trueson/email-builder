import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  EmailSchema,
  EmailBlock,
  RowBlock,
  BlockTypeKey,
} from '../types/emailSchema'
import {
  createRowBlock,
  createTextBlock,
  createImageBlock,
  createGifBlock,
  createButtonBlock,
  createDividerBlock,
  createSpacerBlock,
  createListBlock,
  createTableBlock,
  createVideoBlock,
} from '../types/emailSchema'

const MIN_COLUMN_WIDTH = 5

function parsePercentToNumber(value?: string): number | null {
  if (!value) return null
  const parsed = Number.parseFloat(value.replace('%', '').trim())
  return Number.isFinite(parsed) ? parsed : null
}

function formatPercent(value: number): string {
  const fixed = Number(value.toFixed(2))
  const normalized = Number.isInteger(fixed) ? `${fixed}` : `${fixed}`
  return `${normalized}%`
}

function normalizePercentValues(values: number[]): number[] {
  if (!values.length) return []
  const rounded = values.map((v) => Number(v.toFixed(2)))
  const sum = rounded.reduce((acc, v) => acc + v, 0)
  const delta = Number((100 - sum).toFixed(2))
  if (Math.abs(delta) < 0.01) return rounded
  let maxIndex = 0
  for (let i = 1; i < rounded.length; i++) {
    const current = rounded[i] ?? Number.NEGATIVE_INFINITY
    const currentMax = rounded[maxIndex] ?? Number.NEGATIVE_INFINITY
    if (current > currentMax) maxIndex = i
  }
  const corrected = (rounded[maxIndex] ?? 0) + delta
  rounded[maxIndex] = Number(corrected.toFixed(2))
  return rounded
}

export const useEmailStore = defineStore('email', () => {
  const schema = ref<EmailSchema>({
    body: [],
  })

  const selectedBlockId = ref<string | null>(null)
  const selectedColumnPath = ref<{ rowId: string; columnIndex: number } | null>(
    null
  )

  const body = computed(() => schema.value.body)

  const selectedBlock = computed(() => {
    const id = selectedBlockId.value
    if (!id) return null
    return findBlockInTree(schema.value.body, id)
  })

  function findBlockInTree(
    blocks: EmailBlock[],
    targetId: string
  ): { block: EmailBlock; parentBlocks: EmailBlock[]; columnIndex?: number } | null {
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i]
      if (!block) continue
      if (block.id === targetId) {
        return { block, parentBlocks: blocks }
      }
      if (block.type === 'row') {
        const row = block as RowBlock
        for (let colIdx = 0; colIdx < row.props.columns.length; colIdx++) {
          const col = row.props.columns[colIdx]
          if (col) {
            const found = findBlockInTree(col.components, targetId)
            if (found) return found
          }
        }
      }
    }
    return null
  }

  function getParentBlocksAndIndex(
    blocks: EmailBlock[],
    targetId: string
  ): { blocks: EmailBlock[]; index: number } | null {
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i]
      if (!block) continue
      if (block.id === targetId) return { blocks, index: i }
      if (block.type === 'row') {
        const row = block as RowBlock
        for (const col of row.props.columns) {
          const found = getParentBlocksAndIndex(col.components, targetId)
          if (found) return found
        }
      }
    }
    return null
  }

  function addBlockToBody(block: EmailBlock, index?: number) {
    const current = schema.value.body
    const next =
      index !== undefined && index >= 0 && index <= current.length
        ? [...current.slice(0, index), block, ...current.slice(index)]
        : [...current, block]
    schema.value = { ...schema.value, body: next }
  }

  function addBlockToColumn(
    rowId: string,
    columnIndex: number,
    block: EmailBlock,
    index?: number
  ) {
    const found = findBlockInTree(schema.value.body, rowId)
    const row = found?.block as RowBlock | undefined
    if (!row || row.type !== 'row') return
    const col = row.props.columns[columnIndex]
    if (!col) return
    const current = col.components
    const next =
      index !== undefined && index >= 0 && index <= current.length
        ? [...current.slice(0, index), block, ...current.slice(index)]
        : [...current, block]
    const newColumns = row.props.columns.map((c, i) =>
      i === columnIndex ? { ...c, components: next } : c
    )
    updateRow(rowId, { columns: newColumns })
  }

  function removeBlock(blockId: string) {
    const parent = getParentBlocksAndIndex(schema.value.body, blockId)
    if (!parent) return
    const next = parent.blocks.filter((_, i) => i !== parent.index)
    if (parent.blocks === schema.value.body) {
      schema.value = { ...schema.value, body: next }
    } else {
      const newBody: EmailBlock[] = schema.value.body.map((b) => {
        if (b.type !== 'row') return b
        const row = b as RowBlock
        const colIdx = row.props.columns.findIndex((col) =>
          col.components === parent.blocks
        )
        if (colIdx === -1) return b
        const newColumns = row.props.columns.map((c, i) =>
          i === colIdx ? { ...c, components: next } : c
        )
        return { ...b, props: { ...row.props, columns: newColumns } } as RowBlock
      })
      schema.value = { ...schema.value, body: newBody }
    }
    if (selectedBlockId.value === blockId) selectedBlockId.value = null
  }

  function updateBlockProps<T extends EmailBlock>(
    blockId: string,
    props: Partial<T['props']>
  ) {
    const updateBlocks = (blocks: EmailBlock[]): [EmailBlock[], boolean] => {
      let changed = false
      const nextBlocks = blocks.map((block) => {
        if (block.id === blockId) {
          changed = true
          return { ...block, props: { ...block.props, ...props } } as EmailBlock
        }
        if (block.type !== 'row') return block
        const row = block as RowBlock
        let rowChanged = false
        const nextColumns = row.props.columns.map((col) => {
          const [nextChildren, childChanged] = updateBlocks(col.components)
          if (!childChanged) return col
          rowChanged = true
          return { ...col, components: nextChildren }
        })
        if (!rowChanged) return block
        changed = true
        return {
          ...row,
          props: {
            ...row.props,
            columns: nextColumns,
          },
        } as RowBlock
      })
      return [nextBlocks, changed]
    }

    const [nextBody, changed] = updateBlocks(schema.value.body)
    if (!changed) return
    schema.value = { ...schema.value, body: nextBody }
  }

  function setSelectedBlock(id: string | null) {
    selectedBlockId.value = id
  }

  function setSelectedColumnPath(path: {
    rowId: string
    columnIndex: number
  } | null) {
    selectedColumnPath.value = path
  }

  function moveBlock(
    blockId: string,
    targetBlocks: EmailBlock[],
    targetIndex: number
  ) {
    const parent = getParentBlocksAndIndex(schema.value.body, blockId)
    if (!parent) return
    const [block] = parent.blocks.splice(parent.index, 1)
    if (!block) return
    const isSameArray = parent.blocks === targetBlocks
    const adjustedIndex =
      isSameArray && targetIndex > parent.index ? targetIndex - 1 : targetIndex
    targetBlocks.splice(adjustedIndex, 0, block)
  }

  function reorderBody(newOrder: EmailBlock[]) {
    schema.value = { ...schema.value, body: [...newOrder] }
  }

  function reorderColumnComponents(
    rowId: string,
    columnIndex: number,
    newOrder: EmailBlock[]
  ) {
    const found = findBlockInTree(schema.value.body, rowId)
    const row = found?.block as RowBlock | undefined
    if (!row || row.type !== 'row') return
    const newColumns = row.props.columns.map((c, i) =>
      i === columnIndex ? { ...c, components: [...newOrder] } : c
    )
    updateRow(rowId, { columns: newColumns })
  }

  function updateRow(
    rowId: string,
    props: Partial<RowBlock['props']>
  ) {
    updateBlockProps<RowBlock>(rowId, props)
  }

  function updateRowColumnWidth(
    rowId: string,
    columnIndex: number,
    width: string
  ) {
    const found = findBlockInTree(schema.value.body, rowId)
    const row = found?.block as RowBlock | undefined
    if (!row || row.type !== 'row') return
    const col = row.props.columns[columnIndex]
    if (!col) return

    const count = row.props.columns.length
    if (count === 1) {
      const newColumns = row.props.columns.map((column) => ({
        ...column,
        width: '100%',
      }))
      updateRow(rowId, { columns: newColumns })
      return
    }

    const desiredRaw = parsePercentToNumber(width)
    const desired = Number.isFinite(desiredRaw)
      ? Math.max(MIN_COLUMN_WIDTH, desiredRaw as number)
      : null
    if (desired === null) return

    const fallback = 100 / count
    const currentNumbers = row.props.columns.map(
      (column) => parsePercentToNumber(column.width) ?? fallback
    )

    const siblingIndexes = row.props.columns
      .map((_, idx) => idx)
      .filter((idx) => idx !== columnIndex)

    const minRemaining = siblingIndexes.length * MIN_COLUMN_WIDTH
    const nextTarget = Math.min(desired, 100 - minRemaining)
    const remaining = 100 - nextTarget

    const siblingCurrentTotal = siblingIndexes.reduce(
      (acc, idx) => acc + Math.max(currentNumbers[idx] ?? 0, 0),
      0
    )

    const nextNumbers = [...currentNumbers]
    nextNumbers[columnIndex] = nextTarget

    if (siblingCurrentTotal <= 0) {
      const equal = remaining / siblingIndexes.length
      siblingIndexes.forEach((idx) => {
        nextNumbers[idx] = equal
      })
    } else {
      siblingIndexes.forEach((idx) => {
        const ratio = Math.max(currentNumbers[idx] ?? 0, 0) / siblingCurrentTotal
        nextNumbers[idx] = remaining * ratio
      })
    }

    const normalized = normalizePercentValues(nextNumbers)
    const newColumns = row.props.columns.map((column, idx) => ({
      ...column,
      width: formatPercent(normalized[idx] ?? fallback),
    }))
    updateRow(rowId, { columns: newColumns })
  }

  /** Factory actions for adding from sidebar */
  const blockFactories = {
    text: createTextBlock,
    image: createImageBlock,
    gif: createGifBlock,
    button: createButtonBlock,
    divider: createDividerBlock,
    spacer: createSpacerBlock,
    list: createListBlock,
    table: createTableBlock,
    video: createVideoBlock,
    row1: () => createRowBlock(1),
    row2: () => createRowBlock(2),
    row3: () => createRowBlock(3),
    row4: () => createRowBlock(4),
  }

  function createBlock(type: BlockTypeKey): EmailBlock | RowBlock {
    return blockFactories[type]() as EmailBlock | RowBlock
  }

  function setSchema(newSchema: EmailSchema) {
    schema.value = newSchema
  }

  function resetSelection() {
    selectedBlockId.value = null
    selectedColumnPath.value = null
  }

  return {
    schema,
    body,
    selectedBlockId,
    selectedBlock,
    selectedColumnPath,
    findBlockInTree,
    getParentBlocksAndIndex,
    addBlockToBody,
    addBlockToColumn,
    removeBlock,
    updateBlockProps,
    setSelectedBlock,
    setSelectedColumnPath,
    moveBlock,
    reorderBody,
    reorderColumnComponents,
    updateRowColumnWidth,
    createBlock,
    setSchema,
    resetSelection,
  }
})
