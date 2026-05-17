import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginScreen } from '@/components/login/LoginScreen';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

// Supabase 클라이언트 모킹
const mockSignInWithPassword = vi.fn();
const mockSignUp = vi.fn();
const mockSignInWithOAuth = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mockSignInWithPassword,
      signUp: mockSignUp,
      signInWithOAuth: mockSignInWithOAuth,
    },
  }),
}));

beforeEach(() => {
  push.mockClear();
  mockSignInWithPassword.mockClear();
  mockSignUp.mockClear();
  mockSignInWithOAuth.mockClear();
});

describe('LoginScreen', () => {
  it('renders the split layout: dark hero and the form', () => {
    render(<LoginScreen />);
    expect(screen.getByText('매일의 흐름')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '다시 오신 것을 환영합니다' }),
    ).toBeInTheDocument();
  });

  it('renders the social buttons and the email/password fields', () => {
    render(<LoginScreen />);
    expect(screen.getByRole('button', { name: /Google/ })).toBeInTheDocument();
    expect(screen.getByLabelText('이메일')).toBeInTheDocument();
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument();
  });

  it('toggles the "로그인 상태 유지" checkbox', async () => {
    render(<LoginScreen />);
    const cb = screen.getByRole('checkbox', { name: '로그인 상태 유지' });
    const initial = cb.getAttribute('aria-checked');
    await userEvent.click(cb);
    expect(
      screen.getByRole('checkbox', { name: '로그인 상태 유지' }),
    ).not.toHaveAttribute('aria-checked', initial!);
  });

  it('calls signInWithPassword with typed credentials and navigates to /main on success', async () => {
    mockSignInWithPassword.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });

    render(<LoginScreen />);
    await userEvent.clear(screen.getByLabelText('이메일'));
    await userEvent.type(screen.getByLabelText('이메일'), 'test@example.com');
    await userEvent.clear(screen.getByLabelText('비밀번호'));
    await userEvent.type(screen.getByLabelText('비밀번호'), 'password123');

    await userEvent.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => {
      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(push).toHaveBeenCalledWith('/main');
    });
  });

  it('shows error message when login fails', async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: '이메일 또는 비밀번호가 올바르지 않습니다.' },
    });

    render(<LoginScreen />);
    await userEvent.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(push).not.toHaveBeenCalled();
  });

  it('calls signUp on 회원가입 button click and navigates to /main on success', async () => {
    mockSignUp.mockResolvedValue({ data: { user: { id: 'u2' } }, error: null });

    render(<LoginScreen />);
    await userEvent.clear(screen.getByLabelText('이메일'));
    await userEvent.type(screen.getByLabelText('이메일'), 'new@example.com');
    await userEvent.clear(screen.getByLabelText('비밀번호'));
    await userEvent.type(screen.getByLabelText('비밀번호'), 'newpass123');

    await userEvent.click(screen.getByRole('button', { name: '회원가입' }));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'newpass123',
      });
      expect(push).toHaveBeenCalledWith('/main');
    });
  });

  it('shows error message when sign up fails', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: null },
      error: { message: '이미 사용 중인 이메일입니다.' },
    });

    render(<LoginScreen />);
    await userEvent.click(screen.getByRole('button', { name: '회원가입' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('calls signInWithOAuth with google provider on Google 버튼 click', async () => {
    mockSignInWithOAuth.mockResolvedValue({ data: {}, error: null });

    render(<LoginScreen />);
    await userEvent.click(screen.getByRole('button', { name: /Google/ }));

    await waitFor(() => {
      expect(mockSignInWithOAuth).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'google' }),
      );
    });
  });
});
