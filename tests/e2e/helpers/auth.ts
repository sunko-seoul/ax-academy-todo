import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface TestUser {
  email: string;
  password: string;
  userId?: string;
}

/** 고유한 테스트용 이메일 생성 */
export function makeTestEmail(): string {
  return `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@e2e.test`;
}

/** 테스트용 계정 생성 후 반환 */
export async function signUpTestUser(
  email: string,
  password: string
): Promise<TestUser> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(`signUp failed: ${error.message}`);
  return { email, password, userId: data.user?.id };
}

/** 테스트용 계정으로 로그인 */
export async function signInTestUser(
  email: string,
  password: string
): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`signIn failed: ${error.message}`);
}

/** 현재 로그인한 사용자의 모든 todos 삭제 후 로그아웃 (RLS로 본인 데이터만 삭제) */
export async function cleanupTestUser(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // 본인 todos 삭제 (RLS가 허용)
    await supabase.from('todos').delete().eq('user_id', user.id);
  }
  await supabase.auth.signOut();
}
