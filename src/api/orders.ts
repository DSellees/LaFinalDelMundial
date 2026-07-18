import { playerOrderSchema } from '../features/burger-survey/schema'
import type { OrderResponse, PlayerOrder } from '../features/burger-survey/types'

const REQUEST_TIMEOUT_MS = 20_000

export async function submitOrder(order: PlayerOrder): Promise<OrderResponse> {
  const endpoint = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim()
  if (!endpoint) {
    throw new Error(
      'Falta configurar VITE_GOOGLE_SCRIPT_URL. Tu alineación sigue guardada en esta pantalla.',
    )
  }

  const payload = playerOrderSchema.parse(order)
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      redirect: 'follow',
    })

    if (!response.ok) throw new Error('El vestuario no responde en este momento.')

    const data = (await response.json()) as Partial<OrderResponse> & {
      success?: boolean
      message?: string
    }

    if (!data.success || !data.orderCode || !data.shirtNumber) {
      throw new Error(data.message || 'No se ha podido registrar la convocatoria.')
    }

    return {
      success: true,
      orderCode: data.orderCode,
      shirtNumber: data.shirtNumber,
      message: data.message || 'Convocatoria confirmada',
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(
        'El registro está tardando demasiado. Comprueba la conexión y reintenta.',
        { cause: error },
      )
    }
    throw error
  } finally {
    window.clearTimeout(timeout)
  }
}
