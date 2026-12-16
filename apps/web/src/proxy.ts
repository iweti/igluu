import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const site = process.env.IGLUU_PUBLIC_SITE;
  if (!site) return NextResponse.next();

  const path = request.nextUrl.pathname;
  if (path === '/assets/igluu.svg' || path === `/assets/${site}.webp`) {
    return NextResponse.next();
  }
  if (path === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
    return NextResponse.next();
  }
  return new NextResponse('Página não encontrada', { status: 404 });
}

export const config = { matcher: ['/((?!_next/static/).*)'] };
