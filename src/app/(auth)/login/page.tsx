import type { Metadata } from 'next';
import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <>
      <h1>Welcome back</h1>
      <p>Log in to see what&apos;s working.</p>
      <AuthForm mode="login" />
      <div className="auth-switch">
        New here? <Link href="/signup">Create an account</Link>
      </div>
    </>
  );
}
