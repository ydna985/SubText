"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginSchema, signupSchema, type LoginValues, type SignupValues } from '@/lib/schemas';
import { signInWithPhone, signUpWithPhone } from '@/services/auth';

interface AuthFormProps {
  mode: 'login' | 'signup';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const schema = mode === 'signup' ? signupSchema : loginSchema;
  const currentErrors = {} as Record<'name' | 'phone' | 'password', { message?: string } | undefined>;
  const { register, handleSubmit, formState: { errors } } = useForm<SignupValues | LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      password: ''
    } as SignupValues
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsSubmitting(true);

    try {
      const result = mode === 'signup'
        ? await signUpWithPhone(values as SignupValues)
        : await signInWithPhone(values as LoginValues);

      if (result.error) {
        throw result.error;
      }

      toast.success(mode === 'signup' ? 'Account created' : 'Welcome back');
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardDescription>{mode === 'signup' ? 'Create your cast workspace' : 'Continue your script analysis'}</CardDescription>
        <CardTitle>{mode === 'signup' ? 'Start with Subtext' : 'Welcome back to Subtext'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={onSubmit}>
          {mode === 'signup' ? (
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" placeholder="Avery Stone" {...register('name' as const)} />
              {((errors as typeof currentErrors).name) ? <p className="text-sm text-red-300">{(errors as typeof currentErrors).name?.message}</p> : null}
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" placeholder="+1 (555) 123-4567" {...register('phone' as const)} />
            {errors.phone ? <p className="text-sm text-red-300">{errors.phone.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" {...register('password' as const)} />
            {errors.password ? <p className="text-sm text-red-300">{errors.password.message}</p> : null}
          </div>
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {mode === 'signup' ? 'Create account' : 'Sign in'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}