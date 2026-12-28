import React, { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authService } from '../services';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSubmitted(true);
      if (res.data?.previewResetUrl) setPreviewUrl(res.data.previewResetUrl);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 shadow-card">
        {submitted ? (
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold text-[#171717]">Check your inbox</h1>
            <p className="text-sm text-[#858585]">
              If an account exists for <strong>{email}</strong>, a password reset link has been created.
            </p>
            {previewUrl && (
              <div className="rounded-2xl bg-[#F7F7F7] p-3 text-left text-xs break-all">
                <p className="font-bold text-[#FF5A1F] mb-1">Dev Preview Reset Link:</p>
                <a href={previewUrl} className="underline text-[#171717]">
                  {previewUrl}
                </a>
              </div>
            )}
            <Link to="/login" className="block pt-2">
              <Button variant="dark" fullWidth>Back to Login</Button>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-[#171717]">Forgot Password</h1>
            <p className="mt-1 text-sm text-[#858585]">
              Enter your registered email and we&apos;ll send you a reset link.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="you@example.com"
                leftIcon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" fullWidth size="lg" isLoading={loading}>
                Send Reset Link
              </Button>
            </form>
            <p className="mt-5 text-center text-sm">
              <Link to="/login" className="font-semibold text-[#858585] hover:text-[#171717]">
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};
