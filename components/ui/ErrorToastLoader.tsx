'use client'

/**
 * 将 SSR 捕获到的错误在客户端展示为 Toast，而不阻塞服务器组件渲染：
 * - 页面在服务端正常渲染骨架（不崩溃、不空白）
 * - 客户端挂载后触发一次 `showToast`，提示错误
 */
import React from 'react'

import { showToast } from '~/lib'

export function ErrorToastLoader({ title, description }: { title: string; description?: string }) {
  React.useEffect(() => {
    showToast(title, description ?? '')
  }, [title, description])
  return null
}