import { env } from '~/env.mjs'

// Sanity 环境变量处理：
// - 生产环境：严格校验，缺失即抛错，避免打包后运行期异常
// - 开发环境：容忍缺失并回退为 ''，页面使用到图片时有兜底逻辑
export const apiVersion = '2024-02-12'

const isProd = process.env.NODE_ENV === 'production'

export const dataset = isProd
  ? assertValue(env.NEXT_PUBLIC_SANITY_DATASET, 'Missing environment variable: NEXT_PUBLIC_SANITY_DATASET')
  : (env.NEXT_PUBLIC_SANITY_DATASET ?? '')

export const projectId = isProd
  ? assertValue(env.NEXT_PUBLIC_SANITY_PROJECT_ID, 'Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID')
  : (env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '')

export const useCdn = env.NEXT_PUBLIC_SANITY_USE_CDN

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage)
  }
  return v
}
