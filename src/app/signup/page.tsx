import Link from 'next/link';
import { AuthForm } from '@/components/auth/auth-form';

export default function SignupPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-3xl flex-col justify-center gap-8 py-8">
      <div className="space-y-3 text-center">
        <p className="text-xs uppercase tracking-[0.34em] text-white/45">Subtext</p>
        <h1 className="font-[var(--font-display)] text-4xl font-semibold tracking-tight text-white">Create your collaborative story space</h1>
        <p className="text-white/58">Sign up with your name, phone number, and password to start mapping subtext together.</p>
      </div>
      <AuthForm mode="signup" />
      <p className="text-center text-sm text-white/55">
        Already have an account?{' '}
        <Link className="text-white underline decoration-white/30 underline-offset-4" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}