'use client'

/**
 * 全局统一错误 Toast：
 * - 自动在几秒后消失，不阻塞页面交互
 * - 在根布局挂载，任何地方调用 `showToast` 或 `showApiError` 即可展示
 */
import React from 'react'
import { useSnapshot } from 'valtio'

import { apiErrorToastState } from '~/lib'

export function ApiErrorToast() {
  const s = useSnapshot(apiErrorToastState)
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-end p-4">
      <div className="flex w-full max-w-md flex-col gap-2">
        {s.messages.map((m) => (
          <div
            key={m.id}
            className="pointer-events-auto rounded-lg border bg-white/95 p-3 shadow-lg ring-1 ring-zinc-900/5 dark:border-zinc-700/60 dark:bg-zinc-800/95"
          >
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{m.title}</div>
            {m.description && (
              <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">{m.description}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}