'use client'

import React from 'react'
import { useQuery } from 'react-query'

import { addComment, blogPostState } from '~/app/(main)/blog/blog-post.state'
import { type PostIDLessCommentDto } from '~/db/dto/comment.dto'
import { apiFetch, showApiError } from '~/lib'
import { type Post } from '~/sanity/schemas/post'

export function BlogPostStateLoader({ post }: { post: Post }) {
  // 加载评论状态：
  // - 用 React Query 按 `_id` 缓存键拉取评论列表
  // - 改为请求后端的 `/posts/{id}/comments` 接口，保持返回 DTO 结构（含 Hashids 编码）
  // - 失败时调用 `showApiError` 打开全局错误弹窗，展示后端返回的 `description`
  const { data: comments } = useQuery(
    ['comments', post._id],
    async () => {
      return apiFetch<PostIDLessCommentDto[]>(`/posts/${post._id}/comments`)
    },
    { initialData: [], onError: (e) => showApiError(e) }
  )

  React.useEffect(() => {
    blogPostState.postId = post._id
  }, [post._id])
  React.useEffect(() => {
    // only append new comments
    comments?.forEach((comment) => {
      if (blogPostState.comments.find((c) => c.id === comment.id)) return
      addComment(comment)
    })
  }, [comments])

  return null
}
