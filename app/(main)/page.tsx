import React from 'react'

import { BlogPosts } from '~/app/(main)/blog/BlogPosts'
import { Headline } from '~/app/(main)/Headline'
import { Newsletter } from '~/app/(main)/Newsletter'
import { Photos } from '~/app/(main)/Photos'
import { Resume } from '~/app/(main)/Resume'
import { PencilSwooshIcon } from '~/assets'
import { Container } from '~/components/ui/Container'
import { ErrorToastLoader } from '~/components/ui/ErrorToastLoader'
import { getSettings } from '~/sanity/queries'

export default async function BlogHomePage() {
  let settings: Awaited<ReturnType<typeof getSettings>> | null = null
  let errorForToast: { title: string; description?: string } | null = null
  try {
    settings = await getSettings()
  } catch (e) {
    const message = (e as Error)?.message || '接口调用失败'
    const description = (e as { description?: string })?.description || '请稍后再试或联系管理员'
    // 不抛错，保证页面框架可渲染；在客户端提示 Toast
    errorForToast = { title: message, description }
  }

  return (
    <>
      <Container className="mt-10">
        <Headline />
      </Container>

      {settings?.heroPhotos && <Photos photos={settings.heroPhotos} />}

      <Container className="mt-24 md:mt-28">
        <div className="mx-auto grid max-w-xl grid-cols-1 gap-y-20 lg:max-w-none lg:grid-cols-2">
          <div className="flex flex-col gap-6 pt-6">
            <h2 className="flex items-center text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <PencilSwooshIcon className="h-5 w-5 flex-none" />
              <span className="ml-2">近期文章</span>
            </h2>
            <BlogPosts />
          </div>
          <aside className="space-y-10 lg:sticky lg:top-8 lg:h-fit lg:pl-16 xl:pl-20">
            <Newsletter />
            {settings?.resume && <Resume resume={settings.resume} />}
            {errorForToast && (
              <ErrorToastLoader title={errorForToast.title} description={errorForToast.description} />
            )}
          </aside>
        </div>
      </Container>
    </>
  )
}

export const revalidate = 60
