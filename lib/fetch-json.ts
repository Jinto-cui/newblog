export async function jsonOrError<T>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || ''
  const isJson = ct.includes('application/json')
  if (isJson) {
    let data: unknown = null
    try {
      data = await res.json()
    } catch {
      data = null
    }
    if (!res.ok) {
      const msg =
        (data && typeof data === 'object' && 'error' in (data as Record<string, unknown>)
          ? String((data as Record<string, unknown>).error)
          : (data && typeof data === 'object' && 'message' in (data as Record<string, unknown>)
              ? String((data as Record<string, unknown>).message)
              : `${res.status} ${res.statusText}`)) || `${res.status} ${res.statusText}`
      throw new Error(msg)
    }
    return data as T
  }
  const text = await res.text().catch(() => '')
  if (!res.ok) {
    const msg = text && text.trim().length ? text : `${res.status} ${res.statusText}`
    throw new Error(msg)
  }
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error('响应不是 JSON')
  }
}