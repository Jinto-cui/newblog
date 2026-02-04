/**
 * 前端统一 API 工具与错误处理封装
 *
 * 目的：
 * - 统一前端调用你自建 Spring Boot 后端的请求入口与返回值解包逻辑
 * - 对后端的统一返回结构 Result<T>（包含 code / message / description / data）进行标准化处理
 * - 当后端返回统一异常（或非 2xx），在客户端以弹窗形式展示 description（配合 ApiErrorDialog 组件）
 *
 * 关键约定：
 * - 成功返回：HTTP 2xx 且 `code === 0`，此时从 `data` 字段取出业务数据并返回给调用方
 * - 失败返回：
 *   - HTTP 非 2xx：优先尝试解析响应体中的 `code / message / description`，并抛出 ApiError
 *   - HTTP 2xx 且 `code !== 0`：视为业务失败，抛出 ApiError（message/description 来自后端）
 * - ApiError 将被客户端捕获并调用 `showApiError(err)` 打开全局弹窗，展示错误主题与描述
 */
import { proxy } from 'valtio'

import { env } from '~/env.mjs'

type ResultEnvelope = { code?: number; message?: string; description?: string; data?: unknown }

/**
 * 生成站点内页面 URL（用于构建链接等）
 * - 生产环境使用 `NEXT_PUBLIC_SITE_URL`
 * - 开发环境默认 `http://localhost:3000`
 */
export function url(path = '') {
  const baseUrl =
    process.env.NODE_ENV === 'production'
      ? env.NEXT_PUBLIC_SITE_URL
      : 'http://localhost:3000'

  return new URL(path, baseUrl)
}

// 后端基地址辅助函数：
// - 目的：集中管理“前端调用后端”的基础 URL，便于在不同环境切换（本地/测试/生产）
// - 来源：读取环境变量 `NEXT_PUBLIC_BACKEND_API_BASE_URL`，默认本地开发为 `http://localhost:8080`
// - 用法：`fetch(api('/posts?limit=20'))` 会生成完整 URL（例如 `http://localhost:8080/posts?limit=20`）
/**
 * 生成后端 API 完整 URL
 * - 读取 `NEXT_PUBLIC_BACKEND_API_BASE_URL` 作为后端基地址（开发默认 `http://localhost:8080`）
 * - 统一在路径前添加 `/rest/v1` 前缀，保证所有请求按你的后端路由组织
 * - 示例：`api('/posts?limit=20')` → `http://localhost:8080/rest/v1/posts?limit=20`
 */
export function api(path = '') {
  const baseUrl = env.NEXT_PUBLIC_BACKEND_API_BASE_URL ?? 'http://localhost:8080'
  const p = path.startsWith('/rest/v1')
    ? path
    : `/rest/v1${path.startsWith('/') ? '' : '/'}${path}`
  return new URL(p, baseUrl)
}

// 统一封装后端 Result<T> 响应的解包：
// - 后端返回形如 { code, message, description, data }
// - 前端只需要使用 data，因此此函数自动解包并返回 data；
// - 若后端直接返回原始数据（非包裹），也能兼容地直接返回。
/**
 * 统一的后端请求封装：
 * - 负责发起请求、解析响应头（content-type / request-id）、解包 JSON 或文本
 * - 对 Result<T> 进行标准判断：成功返回 data，失败抛出 ApiError 供上层弹窗展示
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const urlObj = api(path)
  if (process.env.NODE_ENV !== 'production') {
    console.info('[apiFetch]', urlObj.toString(), init?.method ?? 'GET')
  }
  const res = await fetch(urlObj, init)
  const ct = res.headers.get('content-type') || ''
  const requestId =
    res.headers.get('x-request-id') ?? res.headers.get('X-Request-ID') ?? ''
  let json: unknown = null
  let text: string | null = null
  if (ct.includes('application/json')) {
    try {
      json = await res.json()
    } catch {
      json = null
    }
  } else {
    try {
      text = await res.text()
    } catch {
      text = null
    }
  }
  if (!res.ok) {
    const obj = json && typeof json === 'object' ? (json as ResultEnvelope) : undefined
    let code = res.status
    let message = res.statusText
    let description = ''
    if (obj) {
      if (typeof obj.code === 'number') code = obj.code
      if (typeof obj.message === 'string') message = obj.message
      if (typeof obj.description === 'string') description = obj.description
    }
    if (process.env.NODE_ENV !== 'production') {
      console.error('[apiFetch:error]', res.status, message, `requestId:${requestId}`)
    }
    throw new ApiError(message, code, description, res.status, requestId)
  }
  if (json && typeof json === 'object' && 'code' in (json as Record<string, unknown>)) {
    const obj = json as ResultEnvelope
    let code = 0
    let message = ''
    let description = ''
    if (typeof obj.code === 'number') code = obj.code
    if (typeof obj.message === 'string') message = obj.message
    if (typeof obj.description === 'string') description = obj.description
    if (code !== 20000) {
      throw new ApiError(message, code, description, res.status, requestId)
    }
  }
  if (json && typeof json === 'object' && 'data' in json) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[apiFetch:ok]', urlObj.toString(), res.status, '', `requestId:${requestId}`)
    }
    return (json.data as T)
  }
  if (json !== null) {
    if (process.env.NODE_ENV !== 'production') {
      let preview = ''
      try {
        preview = JSON.stringify(json)
      } catch {
        preview = ''
      }
      if (preview.length > 500) preview = preview.slice(0, 500) + '...'
      console.info('[apiFetch:ok]', urlObj.toString(), res.status, preview, `[${requestId}]`)
    }
    return json as T
  }
  if (text) {
    if (process.env.NODE_ENV !== 'production') {
      let preview = text
      if (preview.length > 500) preview = preview.slice(0, 500) + '...'
      console.info('[apiFetch:ok]', urlObj.toString(), res.status, preview, `[${requestId}]`)
    }
    try {
      return JSON.parse(text) as T
    } catch {
      return text as unknown as T
    }
  }
  return null as unknown as T
}

/**
 * 统一错误类型：前端抛出的业务错误
 * - `code` 与后端 ErrorCode 对齐，用于分类与定位
 * - `description` 为后端更详细的错误描述，供用户弹窗展示
 * - `status` 与 `requestId` 便于日志与链路排查
 */
export class ApiError extends Error {
  code: number
  description?: string
  status?: number
  requestId?: string
  constructor(message: string, code: number, description?: string, status?: number, requestId?: string) {
    super(message)
    this.code = code
    this.description = description
    this.status = status
    this.requestId = requestId
  }
}

/**
 * 全局错误弹窗的状态容器（使用 valtio）
 * - `open` 控制弹窗显示
 * - `title` 来自后端的 `message`
 * - `description` 来自后端的 `description`
 */
export const apiErrorModalState = proxy<{ open: boolean; title: string; description: string }>({ open: false, title: '', description: '' })

/**
 * 打开全局错误弹窗：
 * - 在客户端捕获到 ApiError 时调用
 * - 将后端返回的 `message/description` 写入弹窗状态以供展示
 */
export function showApiError(err: unknown) {
  if (typeof window === 'undefined') return
  const e = err as ApiError
  const title = e.message || '请求失败'
  const description = e.description || ''
  showToast(title, description)
}

/**
 * 统一 Toast 状态与展示：在若干秒后自动关闭，不影响页面框架渲染
 */
export const apiErrorToastState = proxy<{ messages: { id: number; title: string; description: string }[] }>({ messages: [] })

export function showToast(title: string, description = '') {
  if (typeof window === 'undefined') return
  const id = Date.now()
  apiErrorToastState.messages.push({ id, title, description })
  setTimeout(() => {
    const idx = apiErrorToastState.messages.findIndex((m) => m.id === id)
    if (idx >= 0) apiErrorToastState.messages.splice(idx, 1)
  }, 4000)
}
