import type { Metadata } from 'next';
import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = { title: 'Create an account' };

export default function SignupPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p>Start logging posts, find your patterns.</p>
      <AuthForm mode="signup" />
      <div className="auth-switch">
        Already have an account? <Link href="/login">Log in</Link>
      </div>
    </>
  );
}
