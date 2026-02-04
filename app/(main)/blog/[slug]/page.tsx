import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlogPostPage } from '~/app/(main)/blog/BlogPostPage'
import { apiFetch } from '~/lib'
import { getBlogPost } from '~/sanity/queries'

export const generateMetadata = async ({
  params,
}: {
  params: { slug: string }
}) => {
  const post = await getBlogPost(params.slug)
  if (!post) {
    notFound()
  }

  const { title, description, mainImage } = post

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: mainImage.asset.url,
        },
      ],
      type: 'article',
    },
    twitter: {
      images: [
        {
          url: mainImage.asset.url,
        },
      ],
      title,
      description,
      card: 'summary_large_image',
      site: '@thecalicastle',
      creator: '@thecalicastle',
    },
  } satisfies Metadata
}

export default async function BlogPage({
  params,
}: {
  params: { slug: string }
}) {
  const post = await getBlogPost(params.slug)
  if (!post) {
    notFound()
  }

  // 详情页打开时递增浏览量：
  // - 改为请求后端 `POST /posts/{id}/views/incr`，返回最新计数
  let views = 0
  try {
    const data = await apiFetch<number | { views: number }>(`/posts/${post._id}/views/incr`, { method: 'POST' })
    views = typeof data === 'number' ? data : (data as { views: number }).views
  } catch {
    views = 0
  }

  let reactions: number[] = []
  try {
    // 拉取文章表情互动数据，保持返回为长度为 4 的计数数组
    const data = await apiFetch<number[]>(`/posts/${post._id}/reactions`)
    if (Array.isArray(data)) {
      reactions = data
    }
  } catch (error) {
    console.error(error)
  }

  let relatedViews: number[] = []
  // 相关文章的浏览量批量查询：与列表页一致，后端聚合返回
  if (typeof post.related !== 'undefined' && post.related.length > 0) {
    const ids = post.related.map((p) => p._id).join(',')
    relatedViews = await apiFetch<number[]>(`/posts/views?ids=${ids}`)
  }

  return (
    <BlogPostPage
      post={post}
      views={views}
      relatedViews={relatedViews}
      reactions={reactions.length > 0 ? reactions : undefined}
    />
  )
}

export const revalidate = 60
