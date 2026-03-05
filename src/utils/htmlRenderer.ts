/**
 * Converts the editor JSON schema into email-safe HTML.
 * Uses table-based layout and inline styles for Outlook/Gmail/Apple Mail compatibility.
 */

import type {
  EmailSchema,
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
} from '../types/emailSchema'

const EMAIL_WIDTH = 600

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m] ?? m)
}

function renderText(block: TextBlock): string {
  const p = block.props
  const style = [
    `font-size: ${p.fontSize}`,
    `font-family: ${p.fontFamily}`,
    `color: ${p.color}`,
    `text-align: ${p.textAlign}`,
    `line-height: ${p.lineHeight}`,
    p.padding ? `padding: ${p.padding}` : '',
  ]
    .filter(Boolean)
    .join('; ')
  return `<tr><td style="${style}">${escapeHtml(p.content).replace(/\n/g, '<br />')}</td></tr>`
}

function renderImage(block: ImageBlock): string {
  const p = block.props
  const alignMap = { left: 'left', center: 'center', right: 'right' }
  const style = [
    `padding: ${p.padding || '0'}`,
    `text-align: ${alignMap[p.alignment]}`,
  ].join('; ')
  const imgStyle = [
    `max-width: ${p.width}`,
    p.height !== 'auto' ? `height: ${p.height}` : '',
    'display: block',
    'border: 0',
    'outline: none',
    'text-decoration: none',
  ]
    .filter(Boolean)
    .join('; ')
  return `<tr><td style="${style}"><img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.alt || '')}" width="${p.width === '100%' ? EMAIL_WIDTH : p.width}" style="${imgStyle}" /></td></tr>`
}

function renderGif(block: GifBlock): string {
  const asImage: ImageBlock = {
    id: block.id,
    type: 'image',
    props: {
      src: block.props.src,
      width: block.props.width,
      height: block.props.height,
      alt: block.props.alt,
      alignment: block.props.alignment,
      padding: block.props.padding,
    },
  }
  return renderImage(asImage)
}

function renderButton(block: ButtonBlock): string {
  const p = block.props
  const style = [
    `padding: ${p.padding}`,
    `background-color: ${p.backgroundColor}`,
    `color: ${p.textColor}`,
    `border-radius: ${p.borderRadius}`,
    'text-decoration: none',
    'display: inline-block',
    'font-family: Arial, sans-serif',
    'font-size: 16px',
    'border: none',
  ].join('; ')
  const alignMap = { left: 'left', center: 'center', right: 'right' }
  const cellStyle = `padding: 10px 0; text-align: ${alignMap[p.alignment]}`
  return `<tr><td style="${cellStyle}"><a href="${escapeHtml(p.url)}" style="${style}">${escapeHtml(p.text)}</a></td></tr>`
}

function renderDivider(block: DividerBlock): string {
  const p = block.props
  const style = [
    `padding: ${p.padding || '0'}`,
    'font-size: 0',
    'line-height: 0',
  ].join('; ')
  return `<tr><td style="${style}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top: ${p.thickness} solid ${p.color}"></td></tr></table></td></tr>`
}

function renderSpacer(block: SpacerBlock): string {
  const h = block.props.height
  return `<tr><td style="height: ${h}; line-height: ${h}; font-size: 0;">&nbsp;</td></tr>`
}

function renderList(block: ListBlock): string {
  const p = block.props
  const style = [
    `color: ${p.color}`,
    `font-size: ${p.fontSize}`,
    p.padding ? `padding: ${p.padding}` : '',
    'margin: 0',
  ]
    .filter(Boolean)
    .join('; ')
  const items = p.items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')
  return `<tr><td><ul style="${style}">${items || '<li></li>'}</ul></td></tr>`
}

function renderTable(block: TableBlock): string {
  const p = block.props
  const colCount = Math.max(1, p.columns || 1)
  const rows = p.rows
    .map((row) => {
      const cells = [...row]
      while (cells.length < colCount) cells.push('')
      const htmlCells = cells
        .slice(0, colCount)
        .map((cell) => {
          const style = [
            `border: ${p.border}`,
            `padding: ${p.padding}`,
            `background-color: ${p.backgroundColor}`,
          ].join('; ')
          return `<td style="${style}">${escapeHtml(cell).replace(/\n/g, '<br />')}</td>`
        })
        .join('')
      return `<tr>${htmlCells}</tr>`
    })
    .join('')
  return `<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; table-layout: fixed;">${rows}</table></td></tr>`
}

function renderVideo(block: VideoBlock): string {
  const p = block.props
  const alignMap = { left: 'left', center: 'center', right: 'right' }
  const cellStyle = [
    `padding: ${p.padding || '0'}`,
    `text-align: ${alignMap[p.alignment]}`,
  ].join('; ')
  const imgStyle = [
    `max-width: ${p.width}`,
    'display: block',
    'border: 0',
    'outline: none',
    'text-decoration: none',
  ].join('; ')
  return `<tr><td style="${cellStyle}"><a href="${escapeHtml(p.videoUrl)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.alt || 'Video')}" width="${p.width === '100%' ? EMAIL_WIDTH : p.width}" style="${imgStyle}" /></a></td></tr>`
}

function renderBlock(block: EmailBlock): string {
  switch (block.type) {
    case 'text':
      return renderText(block as TextBlock)
    case 'image':
      return renderImage(block as ImageBlock)
    case 'gif':
      return renderGif(block as GifBlock)
    case 'button':
      return renderButton(block as ButtonBlock)
    case 'divider':
      return renderDivider(block as DividerBlock)
    case 'spacer':
      return renderSpacer(block as SpacerBlock)
    case 'list':
      return renderList(block as ListBlock)
    case 'table':
      return renderTable(block as TableBlock)
    case 'video':
      return renderVideo(block as VideoBlock)
    case 'row':
      return renderRow(block as RowBlock)
    default:
      return ''
  }
}

function renderRow(block: RowBlock): string {
  const p = block.props
  const widthPercent = 100 / p.columns.length

  const cells = p.columns
    .map((col) => {
      const w = col.width || `${widthPercent}%`
      const s = `width: ${w}; vertical-align: top; padding: ${p.padding || '0'}; ${p.backgroundColor && p.backgroundColor !== 'transparent' ? `background-color: ${p.backgroundColor};` : ''}`
      return `<td style="${s}">${renderBlocksToTable(col.components)}</td>`
    })
    .join('')

  return `<tr><td style="padding: 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;"><tr>${cells}</tr></table></td></tr>`
}

function renderBlocksToTable(blocks: EmailBlock[]): string {
  if (blocks.length === 0) {
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding: 8px; min-height: 20px;">&nbsp;</td></tr></table>'
  }
  const rows = blocks.map((b) => renderBlock(b)).join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">${rows}</table>`
}

/**
 * Converts the editor JSON schema into final HTML email markup.
 * Compatible with Gmail, Outlook, and Apple Mail.
 */
export function generateEmailHTML(jsonSchema: EmailSchema): string {
  const bodyContent = jsonSchema.body
    .map((block) => renderBlock(block))
    .join('')

  const innerTable = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; max-width: ${EMAIL_WIDTH}px; margin: 0 auto;">${bodyContent}</table>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Email</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style type="text/css">
    html { scrollbar-width: none; }
    html::-webkit-scrollbar { display: none; }
    body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
    table { border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
  </style>
</head>
<body style="margin: 0; padding: 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding: 20px 0;">
        ${innerTable}
      </td>
    </tr>
  </table>
</body>
</html>`
}
