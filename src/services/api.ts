import { getToken } from './auth-storage';

const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      // A FormData body needs no Content-Type from us: the browser sets it, boundary included.
      ...(options.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(body?.message)
      ? body.message.join(', ')
      : (body?.message ?? 'Something went wrong');
    throw new ApiError(response.status, message);
  }

  return body as T;
}

export interface Language {
  id: string;
  code: string;
  nativeName: string | null;
  isRtl: boolean;
  parentLanguageId: string | null;
}

export function getLanguages() {
  return apiFetch<Language[]>('/languages');
}

export interface CreateUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  nativeLanguageId: string;
}

export function createUser(input: CreateUserInput) {
  return apiFetch<{ id: string }>('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function login(input: { email: string; password: string }) {
  return apiFetch<{ accessToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface LanguageEnrollment {
  id: string;
  userId: string;
  languageId: string;
  proficiencyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: Language;
}

export function createLanguageEnrollment(input: { languageId: string }) {
  return apiFetch<{ id: string }>('/language-enrollments', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getLanguageEnrollments() {
  return apiFetch<LanguageEnrollment[]>('/language-enrollments');
}

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  nativeLanguageId: string;
}

export interface Me {
  id: string;
  email: string;
  emailVerifiedAt: string | null;
  profile: Profile;
}

export function getMe() {
  return apiFetch<Me>('/users/me');
}

export interface Category {
  id: string;
  userId: string;
  name: string;
}

export function getCategories() {
  return apiFetch<Category[]>('/categories');
}

export function createCategory(input: { name: string }) {
  return apiFetch<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export type PartOfSpeech =
  | 'NOUN'
  | 'VERB'
  | 'ADJECTIVE'
  | 'ADVERB'
  | 'PRONOUN'
  | 'PREPOSITION'
  | 'CONJUNCTION'
  | 'PHRASE'
  | 'OTHER';

export type ProficiencyBand = 'RED' | 'YELLOW' | 'GREEN';

export interface VocabularyItem {
  id: string;
  languageEnrollmentId: string;
  targetTerm: string;
  nativeTerm: string;
  transliteration: string | null;
  partOfSpeech: PartOfSpeech;
  // 0.0 (never gets it right) to 1.0 (always gets it right)
  proficiency: number;
  notes: string | null;
  exampleSentence: string | null;
  exampleTranslation: string | null;
  categories: Category[];
}

export function getVocabularyItems(params: {
  languageEnrollmentId: string;
  search?: string;
  partOfSpeech?: PartOfSpeech;
  proficiencyBand?: ProficiencyBand;
  categoryId?: string;
}) {
  const query = new URLSearchParams(
    Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined),
    ) as Record<string, string>,
  );
  return apiFetch<VocabularyItem[]>(`/vocabulary-items?${query.toString()}`);
}

export interface VocabularyCounts {
  red: number;
  yellow: number;
  green: number;
  total: number;
}

export function getVocabularyCounts(params: { languageEnrollmentId: string }) {
  const query = new URLSearchParams(params);
  return apiFetch<VocabularyCounts>(
    `/vocabulary-items/counts?${query.toString()}`,
  );
}

// How a vocabulary item was added. The server defaults to MANUAL when this is omitted.
export type VocabularyItemSource = 'MANUAL' | 'IMPORT' | 'PHOTO';

export interface CreateVocabularyItemInput {
  languageEnrollmentId: string;
  targetTerm: string;
  nativeTerm: string;
  partOfSpeech: PartOfSpeech;
  transliteration?: string;
  notes?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  source?: VocabularyItemSource;
  promptVersion?: string;
  categoryIds?: string[];
}

export function createVocabularyItem(input: CreateVocabularyItemInput) {
  return apiFetch<VocabularyItem>('/vocabulary-items', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface BulkVocabularyItemInput {
  targetTerm: string;
  nativeTerm: string;
  partOfSpeech: PartOfSpeech;
  transliteration?: string;
  notes?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  source?: VocabularyItemSource;
  promptVersion?: string;
  categoryNames?: string[];
}

export interface BulkCreateResult {
  created: number;
  skipped: number;
  errors: { row: number; message: string }[];
}

export function bulkCreateVocabularyItems(input: {
  languageEnrollmentId: string;
  items: BulkVocabularyItemInput[];
}) {
  return apiFetch<BulkCreateResult>('/vocabulary-items/bulk', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface SuggestedCategory {
  // null when the category doesn't exist yet (isNew); it is created only when the learner saves.
  id: string | null;
  name: string;
  isNew: boolean;
}

export interface DuplicateOf {
  id: string;
  targetTerm: string;
  nativeTerm: string;
  categories: string[];
}

export interface PhotoImportItem {
  targetTerm: string;
  nativeTerm: string;
  transliteration: string;
  partOfSpeech: PartOfSpeech;
  notes: string | null;
  exampleSentence: string;
  exampleTranslation: string;
  confidence: 'HIGH' | 'LOW';
  suggestedCategory: SuggestedCategory | null;
  // Codes from the server's checks, e.g. 'example_sentence_missing_target_term'. Empty = none.
  warnings: string[];
  // The word this one matches in the learner's bank, or null if it's new.
  duplicateOf: DuplicateOf | null;
}

export interface PhotoImportResult {
  items: PhotoImportItem[];
  pageNotes: string | null;
  // Which model and prompt read the photo; sent back when saving, as `promptVersion`.
  meta: { model: string; promptVersion: string };
}

// Reads a photo of a vocabulary list. Nothing is saved: the learner reviews the result first.
export function importVocabularyFromPhoto(input: {
  languageEnrollmentId: string;
  image: File;
}) {
  const form = new FormData();
  form.append('languageEnrollmentId', input.languageEnrollmentId);
  form.append('image', input.image, input.image.name);
  return apiFetch<PhotoImportResult>('/vocabulary-items/import-from-photo', {
    method: 'POST',
    body: form,
  });
}
