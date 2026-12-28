import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const schema = z
  .object({
    name: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email address required'),
    phone: z.string().min(8, 'Valid mobile number required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await registerUser(values);
      showToast('Account created! Welcome to Mr Mobiles.', 'success');
      navigate('/');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 shadow-card">
        <div className="flex justify-center mb-5">
          <Logo />
        </div>
        <h1 className="text-2xl font-extrabold text-[#171717] text-center">Create Account</h1>
        <p className="mt-1 text-sm text-[#858585] text-center">
          Join Mr Mobiles for exclusive deals & fast checkout
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3.5">
          <Input
            label="Full Name"
            placeholder="Rahul Sharma"
            leftIcon={<User className="h-4 w-4" />}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Mobile Number"
            placeholder="9876543210"
            leftIcon={<Phone className="h-4 w-4" />}
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Input
            label="Password"
            type={showPwd ? 'text' : 'password'}
            placeholder="Minimum 6 characters"
            leftIcon={<Lock className="h-4 w-4" />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                className="text-[#858585] hover:text-[#171717]"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type={showPwd ? 'text' : 'password'}
            placeholder="Re-enter password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting} className="mt-2">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#858585]">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#FF5A1F] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
