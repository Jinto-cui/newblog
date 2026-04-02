const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

export interface Settings {
  projects?: Array<{
    _id: string
    name: string
    url: string
    description: string
    icon: string
  }> | null
  heroPhotos?: string[] | null
  resume?: Array<{
    company: string
    title: string
    logo: string
    start: string
    end?: string
  }> | null
}

/**
 * 获取站点设置
 */
export async function getSettings(): Promise<Settings> {
  try {
    const res = await fetch(`${API_BASE_URL}/rest/v1/settings`)
    const data = await res.json()
    return data.data || {}
  } catch (error) {
    return {}
  }
}
