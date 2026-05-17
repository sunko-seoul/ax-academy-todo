// Google OAuth 등 소셜 로그인 후 Supabase가 이 URL로 리다이렉트한다.
// code를 세션 토큰으로 교환한 뒤 /main으로 보낸다.
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}/main`);
}
