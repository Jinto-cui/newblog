import { apiFetch } from '~/lib'
import { getLatestBlogPosts } from '~/sanity/queries'

import { BlogPostCard } from './BlogPostCard'

// 博客列表服务端组件：
// - 第一步：调用后端获取文章列表（含主图元数据），保证契约与旧版一致
// - 第二步：根据文章 `_id` 批量查询浏览量（由后端聚合返回），替代原先 Redis mget
export async function BlogPosts({ limit = 5 }) {
  const posts = (await getLatestBlogPosts({ limit, forDisplay: true })) || []
  let views: number[] = []
  if (posts.length > 0) {
    const ids = posts.map((p) => p._id).join(',')
    views = await apiFetch<number[]>(`/posts/views?ids=${ids}`)
  }

  return (
    <>
      {posts.map((post, idx) => (
        <BlogPostCard post={post} views={views[idx] ?? 0} key={post._id} />
      ))}
    </>
  )
}
