import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { RegisterCredentials } from '../RegisterView';
import {
  ApiError,
  createLanguageEnrollment,
  createUser,
  getLanguages,
  login,
  type Language,
} from '../../../services/api';
import { setToken } from '../../../services/auth-storage';
import { useAuth } from '../../../context/useAuth';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  nativeLanguageId: z.string().min(1, 'Select your native language'),
  targetLanguageId: z.string().min(1, 'Select a language to learn'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function languageLabel(language: Language) {
  return language.nativeName ? `${language.nativeName}` : language.code;
}

export function ProfileStep({
  credentials,
}: {
  credentials: RegisterCredentials;
}) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [languages, setLanguages] = useState<Language[]>([]);
  const [languagesError, setLanguagesError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    getLanguages()
      .then(setLanguages)
      .catch(() =>
        setLanguagesError(
          'Could not load languages. Please refresh and try again.',
        ),
      );
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null);
    try {
      await createUser({
        email: credentials.email,
        password: credentials.password,
        firstName: values.firstName,
        lastName: values.lastName,
        nativeLanguageId: values.nativeLanguageId,
      });

      const { accessToken } = await login({
        email: credentials.email,
        password: credentials.password,
      });
      setToken(accessToken);

      await createLanguageEnrollment({ languageId: values.targetLanguageId });

      await refresh();
      navigate('/dashboard');
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg md:p-10">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Tell us about you
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          A few more details to personalize your practice.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="firstName"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                First name
              </label>
              <input
                id="firstName"
                type="text"
                autoComplete="given-name"
                placeholder="First name"
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('firstName')}
              />
              {errors.firstName && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Last name
              </label>
              <input
                id="lastName"
                type="text"
                autoComplete="family-name"
                placeholder="Last name"
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('lastName')}
              />
              {errors.lastName && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="targetLanguageId"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              I want to learn
            </label>
            <select
              id="targetLanguageId"
              defaultValue=""
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('targetLanguageId')}
            >
              <option value="" disabled>
                Select a language
              </option>
              {languages.map((language) => (
                <option key={language.id} value={language.id}>
                  {languageLabel(language)}
                </option>
              ))}
            </select>
            {errors.targetLanguageId && (
              <p className="mt-1.5 text-sm text-red-600">
                {errors.targetLanguageId.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="nativeLanguageId"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              My native language
            </label>
            <select
              id="nativeLanguageId"
              defaultValue=""
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('nativeLanguageId')}
            >
              <option value="" disabled>
                Select your native language
              </option>
              {languages.map((language) => (
                <option key={language.id} value={language.id}>
                  {languageLabel(language)}
                </option>
              ))}
            </select>
            {errors.nativeLanguageId && (
              <p className="mt-1.5 text-sm text-red-600">
                {errors.nativeLanguageId.message}
              </p>
            )}
          </div>

          {languagesError && (
            <p className="text-sm text-red-600">{languagesError}</p>
          )}
          {submitError && <p className="text-sm text-red-600">{submitError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-brand py-3 font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            Create my account
          </button>
        </form>
      </div>
    </div>
  );
}
