import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PasswordField } from '../../../components/PasswordField';
import type { RegisterCredentials } from '../RegisterView';

const credentialsSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type CredentialsFormValues = z.infer<typeof credentialsSchema>;

export function CredentialsStep({
  onSubmit,
}: {
  onSubmit: (credentials: RegisterCredentials) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CredentialsFormValues>({
    resolver: zodResolver(credentialsSchema),
  });

  const handleValid = (values: CredentialsFormValues) => {
    onSubmit({ email: values.email, password: values.password });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg md:p-10">
        <div className="mb-6 flex items-baseline justify-end gap-1 text-sm text-neutral-500">
          Already have an account?
          <Link to="/login" className="font-medium text-brand hover:underline">
            Log in
          </Link>
        </div>

        <h1 className="text-2xl font-semibold text-neutral-900">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Start your personalized language learning journey.
        </p>

        <form
          onSubmit={handleSubmit(handleValid)}
          className="mt-8 space-y-5"
          noValidate
        >
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('email')}
            />
            {errors.email && (
              <p className="mt-1.5 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <PasswordField
            id="password"
            label="Password"
            placeholder="Create a password"
            autoComplete="new-password"
            helperText="At least 8 characters"
            registration={register('password')}
            error={errors.password?.message}
          />

          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            placeholder="Confirm your password"
            autoComplete="new-password"
            registration={register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-brand py-3 font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
