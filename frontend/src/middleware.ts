import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || ''
  const url = request.nextUrl.clone()
  
  const subdomain = hostname.split('.')[0]
  
  if (subdomain && subdomain !== 'www' && subdomain !== 'localhost') {
    url.searchParams.set('tenant', subdomain)
    const response = NextResponse.rewrite(url)
    response.cookies.set('tenant', subdomain)
    return response
  }
  
  const tenantFromCookie = request.cookies.get('tenant')
  if (tenantFromCookie) {
    url.searchParams.set('tenant', tenantFromCookie.value)
    return NextResponse.rewrite(url)
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
