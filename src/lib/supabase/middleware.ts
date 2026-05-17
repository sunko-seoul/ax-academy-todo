// Middleware helper: 세션을 갱신하고 request/response 쿠키를 동기화한다.
// Next.js 루트 middleware.ts에서 호출된다.
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // 세션 갱신 — getUser()를 반드시 호출해야 토큰이 갱신된다.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const protectedPaths = ['/main', '/calendar', '/stats'];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

  // 비로그인 사용자가 보호된 경로에 접근하면 로그인 화면으로 리다이렉트
  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  // 로그인 사용자가 로그인 화면에 접근하면 메인 화면으로 리다이렉트
  if (user && pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/main';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
