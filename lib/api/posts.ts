import { type Post, type PostDetail } from '~/lib/types/post'

// 后端API地址
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

/**
 * 获取所有文章的slug列表
 */
export async function getAllLatestBlogPostSlugs(): Promise<string[]> {
  const res = await fetch(`${API_BASE_URL}/rest/v1/posts/slugs`)
  const data = await res.json()
  return data.data || []
}

/**
 * 获取文章列表（分页）
 */
export async function getLatestBlogPosts(options: {
  limit?: number
  offset?: number
}): Promise<Post[] | null> {
  const { limit = 5, offset = 0 } = options
  const res = await fetch(`${API_BASE_URL}/rest/v1/posts?limit=${limit}&offset=${offset}`)
  const data = await res.json()
  return data.data || null
}

/**
 * 根据slug获取文章详情
 */
export async function getBlogPost(slug: string): Promise<PostDetail | undefined> {
  const res = await fetch(`${API_BASE_URL}/rest/v1/posts/${slug}`)
  if (!res.ok) return undefined
  const data = await res.json()
  return data.data
}
