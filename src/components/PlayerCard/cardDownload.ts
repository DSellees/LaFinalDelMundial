import type { SurveyDraft } from '../../features/burger-survey/types'
import { publicUrl } from '../../lib/publicUrl'

interface CardDownloadOptions {
  draft: SurveyDraft
  code: string
  shirtNumber: number
  summary: string
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word
    if (context.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  })
  if (line) lines.push(line)
  return lines
}

export async function downloadPlayerCard({
  draft,
  code,
  shirtNumber,
  summary,
}: CardDownloadOptions) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 675
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Tu navegador no permite generar la tarjeta.')

  context.fillStyle = '#0b1a2e'
  context.fillRect(0, 0, 1200, 675)

  context.fillStyle = '#f1bf00'
  context.fillRect(72, 64, 8, 548)
  context.font = '700 26px Arial, sans-serif'
  context.letterSpacing = '6px'
  context.fillText('FINAL DEL MUNDIAL · CONVOCATORIA OFICIAL', 120, 100)

  try {
    const crest = await loadImage(publicUrl('teams/spain-crest.png'))
    context.drawImage(crest, 930, 65, 150, 175)
  } catch {
    // La tarjeta sigue siendo útil aunque el recurso local no cargue.
  }

  context.fillStyle = '#ffffff'
  context.font = '700 68px Arial, sans-serif'
  context.fillText(draft.playerName.toUpperCase().slice(0, 24), 120, 230)
  context.fillStyle = '#f1bf00'
  context.font = '700 190px Arial, sans-serif'
  context.fillText(String(shirtNumber).padStart(2, '0'), 115, 460)
  context.fillStyle = '#ffffff'
  context.font = '700 34px Arial, sans-serif'
  context.fillText(code, 430, 365)
  context.fillStyle = '#9eacc0'
  context.font = '600 24px Arial, sans-serif'
  context.fillText('ESPAÑA  ·  VS  ·  ARGENTINA', 430, 415)
  context.fillStyle = '#d8e1ed'
  context.font = '400 23px Arial, sans-serif'
  const lines = wrapText(context, summary, 640)
  lines.slice(0, 3).forEach((line, index) => context.fillText(line, 430, 485 + index * 34))
  context.fillStyle = '#c60b1e'
  context.fillRect(0, 647, 1200, 28)
  context.fillStyle = '#f1bf00'
  context.fillRect(0, 647, 400, 28)

  const link = document.createElement('a')
  link.download = `convocatoria-${code}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
