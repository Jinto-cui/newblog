import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

import { env } from '~/env.mjs'

const url = env.UPSTASH_REDIS_REST_URL
const token = env.UPSTASH_REDIS_REST_TOKEN
const enabled = Boolean(url && token)

const redisStub = {
  get: <T = unknown>(_key: string) => Promise.resolve(null as T | null),
  set: (_key: string, _value: unknown) => Promise.resolve('OK'),
  mget: <T = unknown>(..._keys: string[]) => Promise.resolve([] as (T | null)[]),
  incr: (_key: string) => Promise.resolve(0),
} as unknown as Redis

export const redis = enabled ? new Redis({ url, token }) : redisStub

export const ratelimit = enabled
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, '10 s'),
      analytics: true,
    })
  : ({ limit: () => Promise.resolve({ success: true }) } as unknown as Ratelimit)
