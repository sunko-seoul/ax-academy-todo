'use client';

// Login screen — split layout: dark hero on the left, form on the right.
// Real auth: signInWithPassword, signUp, signInWithOAuth (Google) via Supabase.

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon, GoogleIcon } from '@/components/shared/Icon';
import { Check } from '@/components/shared/Check';
import { createClient } from '@/lib/supabase/client';

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const handleLogin = async () => {
    if (!email || !pw) { setError('이메일과 비밀번호를 입력해주세요.'); return; }
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push('/main');
    }
  };

  const handleSignUp = async () => {
    if (!email || !pw) { setError('이메일과 비밀번호를 입력해주세요.'); return; }
    if (pw.length < 6) { setError('비밀번호는 6자 이상이어야 합니다.'); return; }
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password: pw });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push('/main');
    }
  };

  const handleGoogle = async () => {
    setError(null);
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  };

  return (
    <div className="login">
      {/* Dark hero */}
      <div className="login__side">
        <div className="login__brand">
          <span className="login__brand-mark">
            <Icon name="check" size={16} strokeWidth={2.5} />
          </span>
          <span>
            demodev{' '}
            <span style={{ color: 'var(--color-gray-500)', fontWeight: 500 }}>
              · Tasks
            </span>
          </span>
        </div>

        <div className="login__hero">
          <span className="login__eyebrow">매일의 흐름</span>
          <h2 className="login__title">
            오늘 할 일에만
            <br />
            온전히 집중하세요.
          </h2>
          <p className="login__sub">
            팀과 개인의 모든 작업을 한 곳에서. 마감일, 우선순위, 서브태스크까지 —
            외주 프로젝트의 복잡한 일정을 단순하게 만들어 줍니다.
          </p>
        </div>

        <div className="login__foot">
          © 2026 demodev (대모산개발단). All rights reserved.
        </div>
      </div>

      {/* Form */}
      <div className="login__pane">
        <div className="login__form">
          <div>
            <h1>다시 오신 것을 환영합니다</h1>
            <p style={{ marginTop: 8 }}>
              계정에 로그인하고 오늘의 할 일을 확인하세요.
            </p>
          </div>

          <div className="login__alt">
            <button
              className="btn btn--outline"
              type="button"
              style={{ height: 44, justifyContent: 'center', gap: 8 }}
              onClick={handleGoogle}
              disabled={loading}
            >
              <GoogleIcon size={16} /> Google
            </button>
          </div>

          <div className="login__divider">또는 이메일로</div>

          {error && (
            <p role="alert" style={{ color: 'var(--color-red-500)', fontSize: 14 }}>
              {error}
            </p>
          )}

          <div className="login__group">
            <label htmlFor="login-email">이메일</label>
            <div className="field field--lg">
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="login__group">
            <div className="login__row">
              <label htmlFor="login-pw">비밀번호</label>
            </div>
            <div className="field field--lg">
              <input
                id="login-pw"
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="cb">
            <Check
              checked={remember}
              onToggle={() => setRemember((r) => !r)}
              label="로그인 상태 유지"
            />
            <span>로그인 상태 유지</span>
          </div>

          <button
            className="btn btn--primary btn--lg btn--block"
            type="button"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? '처리 중…' : '로그인'}
          </button>

          <button
            className="btn btn--outline btn--lg btn--block"
            type="button"
            onClick={handleSignUp}
            disabled={loading}
          >
            회원가입
          </button>
        </div>
      </div>
    </div>
  );
}
