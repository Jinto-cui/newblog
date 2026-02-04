'use client'

/**
 * 全局统一错误弹窗组件：
 * - 依赖 `apiErrorModalState`（valtio）获取弹窗内容与开关状态
 * - 被全局挂载在 `app/layout.tsx`，因此任何页面/组件捕获到 ApiError 都可以调用 `showApiError` 打开弹窗
 */
import React from 'react'
import { useSnapshot } from 'valtio'

import { Dialog } from '~/components/ui/Dialog'
import { apiErrorModalState } from '~/lib'

export function ApiErrorDialog() {
  const s = useSnapshot(apiErrorModalState)
  return (
    <Dialog.Root open={s.open} onOpenChange={(o) => (apiErrorModalState.open = o)}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>{s.title}</Dialog.Title>
          <Dialog.Description>{s.description}</Dialog.Description>
        </Dialog.Header>
      </Dialog.Content>
    </Dialog.Root>
  )
}