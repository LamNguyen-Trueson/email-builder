/**
 * Email builder schema types.
 * Represents the JSON structure of the email editor.
 */

export type BlockType =
  | 'text'
  | 'image'
  | 'gif'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'list'
  | 'table'
  | 'video'
  | 'row'

/** Keys for createBlock (includes row1, row2, row3, row4) */
export type BlockTypeKey =
  | 'text'
  | 'image'
  | 'gif'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'list'
  | 'table'
  | 'video'
  | 'row1'
  | 'row2'
  | 'row3'
  | 'row4'

/** Base block with unique id for editor state */
export interface BaseBlock {
  id: string
}

/** Text block configuration */
export interface TextBlockProps {
  content: string
  fontSize: string
  fontFamily: string
  color: string
  textAlign: 'left' | 'center' | 'right'
  lineHeight: string
  padding?: string
}

export interface TextBlock extends BaseBlock {
  type: 'text'
  props: TextBlockProps
}

/** Image block configuration */
export interface ImageBlockProps {
  src: string
  width: string
  height: string
  alt?: string
  alignment: 'left' | 'center' | 'right'
  padding?: string
}

export interface ImageBlock extends BaseBlock {
  type: 'image'
  props: ImageBlockProps
}

/** GIF block configuration (same rendering model as image) */
export interface GifBlockProps {
  src: string
  width: string
  height: string
  alt?: string
  alignment: 'left' | 'center' | 'right'
  padding?: string
}

export interface GifBlock extends BaseBlock {
  type: 'gif'
  props: GifBlockProps
}

/** Button block configuration */
export interface ButtonBlockProps {
  text: string
  url: string
  backgroundColor: string
  textColor: string
  borderRadius: string
  padding: string
  alignment: 'left' | 'center' | 'right'
}

export interface ButtonBlock extends BaseBlock {
  type: 'button'
  props: ButtonBlockProps
}

/** Divider block configuration */
export interface DividerBlockProps {
  color: string
  thickness: string
  padding?: string
}

export interface DividerBlock extends BaseBlock {
  type: 'divider'
  props: DividerBlockProps
}

/** Spacer block configuration */
export interface SpacerBlockProps {
  height: string
}

export interface SpacerBlock extends BaseBlock {
  type: 'spacer'
  props: SpacerBlockProps
}

/** Bullet list block configuration */
export interface ListBlockProps {
  items: string[]
  color: string
  fontSize: string
  padding?: string
}

export interface ListBlock extends BaseBlock {
  type: 'list'
  props: ListBlockProps
}

/** Table block configuration */
export interface TableBlockProps {
  rows: string[][]
  columns: number
  border: string
  padding: string
  backgroundColor: string
}

export interface TableBlock extends BaseBlock {
  type: 'table'
  props: TableBlockProps
}

/** Video block configuration (thumbnail + link, email-safe) */
export interface VideoBlockProps {
  videoUrl: string
  thumbnail: string
  alt?: string
  width: string
  alignment: 'left' | 'center' | 'right'
  padding?: string
}

export interface VideoBlock extends BaseBlock {
  type: 'video'
  props: VideoBlockProps
}

/** Column in a row - contains nested components */
export interface EmailColumn {
  id: string
  width?: string // percentage, e.g. "50%"
  components: EmailBlock[]
}

/** Row (layout) block - 1 to 4 columns */
export interface RowBlockProps {
  columns: EmailColumn[]
  padding?: string
  backgroundColor?: string
}

export interface RowBlock extends BaseBlock {
  type: 'row'
  props: RowBlockProps
}

/** Union of all content/layout blocks */
export type EmailBlock =
  | TextBlock
  | ImageBlock
  | GifBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | ListBlock
  | TableBlock
  | VideoBlock
  | RowBlock

/** Root email schema - list of top-level blocks */
export interface EmailSchema {
  body: EmailBlock[]
}

/** Default props factories for new blocks */
export const defaultTextProps: TextBlockProps = {
  content: 'Edit this text',
  fontSize: '16px',
  fontFamily: 'Arial, sans-serif',
  color: '#333333',
  textAlign: 'left',
  lineHeight: '1.5',
  padding: '10px 0',
}

export const defaultImageProps: ImageBlockProps = {
  src: 'https://via.placeholder.com/600x200',
  width: '100%',
  height: 'auto',
  alt: 'Image',
  alignment: 'center',
  padding: '10px 0',
}

export const defaultGifProps: GifBlockProps = {
  src: 'https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif',
  width: '100%',
  height: 'auto',
  alt: 'GIF',
  alignment: 'center',
  padding: '10px 0',
}

export const defaultButtonProps: ButtonBlockProps = {
  text: 'Click Here',
  url: '#',
  backgroundColor: '#0066cc',
  textColor: '#ffffff',
  borderRadius: '4px',
  padding: '12px 24px',
  alignment: 'center',
}

export const defaultDividerProps: DividerBlockProps = {
  color: '#e0e0e0',
  thickness: '1px',
  padding: '15px 0',
}

export const defaultSpacerProps: SpacerBlockProps = {
  height: '20px',
}

export const defaultListProps: ListBlockProps = {
  items: ['Item 1', 'Item 2'],
  color: '#333333',
  fontSize: '16px',
  padding: '10px 0 10px 20px',
}

export const defaultTableProps: TableBlockProps = {
  rows: [
    ['A1', 'B1'],
    ['A2', 'B2'],
  ],
  columns: 2,
  border: '1px solid #d1d5db',
  padding: '8px',
  backgroundColor: '#ffffff',
}

export const defaultVideoProps: VideoBlockProps = {
  videoUrl: 'https://example.com/video',
  thumbnail: 'https://via.placeholder.com/600x338?text=Video',
  alt: 'Video thumbnail',
  width: '100%',
  alignment: 'center',
  padding: '10px 0',
}

export function createColumnId(): string {
  return `col-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function createBlockId(): string {
  return `block-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/** Create default row with N columns */
export function createRowBlock(columnCount: 1 | 2 | 3 | 4): RowBlock {
  const width = `${100 / columnCount}%`
  const columns: EmailColumn[] = Array.from({ length: columnCount }, () => ({
    id: createColumnId(),
    width,
    components: [],
  }))
  return {
    id: createBlockId(),
    type: 'row',
    props: {
      columns,
      padding: '10px 0',
      backgroundColor: 'transparent',
    },
  }
}

export function createTextBlock(): TextBlock {
  return {
    id: createBlockId(),
    type: 'text',
    props: { ...defaultTextProps },
  }
}

export function createImageBlock(): ImageBlock {
  return {
    id: createBlockId(),
    type: 'image',
    props: { ...defaultImageProps },
  }
}

export function createButtonBlock(): ButtonBlock {
  return {
    id: createBlockId(),
    type: 'button',
    props: { ...defaultButtonProps },
  }
}

export function createGifBlock(): GifBlock {
  return {
    id: createBlockId(),
    type: 'gif',
    props: { ...defaultGifProps },
  }
}

export function createDividerBlock(): DividerBlock {
  return {
    id: createBlockId(),
    type: 'divider',
    props: { ...defaultDividerProps },
  }
}

export function createSpacerBlock(): SpacerBlock {
  return {
    id: createBlockId(),
    type: 'spacer',
    props: { ...defaultSpacerProps },
  }
}

export function createListBlock(): ListBlock {
  return {
    id: createBlockId(),
    type: 'list',
    props: { ...defaultListProps, items: [...defaultListProps.items] },
  }
}

export function createTableBlock(): TableBlock {
  return {
    id: createBlockId(),
    type: 'table',
    props: {
      ...defaultTableProps,
      rows: defaultTableProps.rows.map((r) => [...r]),
    },
  }
}

export function createVideoBlock(): VideoBlock {
  return {
    id: createBlockId(),
    type: 'video',
    props: { ...defaultVideoProps },
  }
}
