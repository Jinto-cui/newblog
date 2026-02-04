import { apiFetch } from '~/lib'
import { type Post, type PostDetail } from '~/sanity/schemas/post'
import { type Project } from '~/sanity/schemas/project'

// 说明：
// 该文件原本使用 Sanity 的 GROQ 查询获取内容数据；
// 现改为调用独立的后端（Spring Boot）提供的 REST 接口，
// 以实现“前后端分离、内容完全由自建后端存储与提供”。

// 获取所有文章 slug，用于站点地图与路由预渲染。
export const getAllLatestBlogPostSlugs = async () => {
  return apiFetch<string[]>('/posts/slugs')
}

// 获取文章列表：支持分页参数（limit/offset）。
// 返回结构与前端现有的 `Post` 类型对齐，包含主图的 lqip 与 dominant 色彩。
type GetBlogPostsOptions = { limit?: number; offset?: number; forDisplay?: boolean }
export const getLatestBlogPosts = async ({ limit = 5, offset = 0 }: GetBlogPostsOptions) => {
  return apiFetch<Post[] | null>(`/posts?limit=${limit}&offset=${offset}`)
}

// 获取文章详情：以 `slug` 查找，包含正文 `body`、目录 `headings` 与 `related` 相关文章。
export const getBlogPost = async (slug: string) => {
  return apiFetch<PostDetail | undefined>(`/posts/${slug}`)
}

// 获取站点设置：项目列表、首页图片、简历信息等，用于首页与 Projects 页面渲染。
export const getSettings = async () => {
  return apiFetch<{
    projects: Project[] | null
    heroPhotos?: string[] | null
    resume?: { company: string; title: string; logo: string; start: string; end?: string }[] | null
  }>(`/settings`)
}
