import { type NextRequest, NextResponse } from 'next/server'

export const config = {
  matcher: ['/((?!_next|studio|.*\\..*).*)'],
}

export default function middleware(_req: NextRequest) {
  return NextResponse.next()
}
