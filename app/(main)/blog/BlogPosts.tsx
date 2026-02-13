import { apiFetch, ApiError } from '~/lib'
import { getLatestBlogPosts } from '~/sanity/queries'

import { BlogPostCard } from './BlogPostCard'
import { ErrorToastLoader } from '~/components/ui/ErrorToastLoader'

// 博客列表服务端组件：
// - 第一步：调用后端获取文章列表（含主图元数据），保证契约与旧版一致
// - 第二步：根据文章 `_id` 批量查询浏览量（由后端聚合返回），替代原先 Redis mget
export async function BlogPosts({ limit = 5 }) {
  let posts = [] as Awaited<ReturnType<typeof getLatestBlogPosts>> extends (infer T) ? NonNullable<T> : never
  let err: { title: string; description?: string } | null = null
  try {
    posts = (await getLatestBlogPosts({ limit, forDisplay: true })) || []
  } catch (e) {
    const ae = e as ApiError
    err = {
      title: ae?.message || '加载文章列表失败',
      description: ae?.description || '',
    }
    posts = []
  }
  let views: number[] = []
  if (posts.length > 0) {
    const ids = posts.map((p) => p._id).join(',')
    try {
      views = await apiFetch<number[]>(`/posts/views?ids=${ids}`)
    } catch (e) {
      const ae = e as ApiError
      err = {
        title: ae?.message || '加载浏览量失败',
        description: ae?.description || '',
      }
      views = Array.from({ length: posts.length }, () => 0)
    }
  }

  return (
    <>
      {err && <ErrorToastLoader title={err.title} description={err.description} />}
      {posts.map((post, idx) => (
        <>
          <BlogPostCard post={post} views={views[idx] ?? 0} />
        </>
      ))}
    </>
  )
}
