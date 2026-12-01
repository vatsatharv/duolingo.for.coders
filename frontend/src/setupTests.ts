import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Create a mock Supabase client that checks localStorage for test sessions
const createMockSupabaseClient = () => ({
  auth: {
    getSession: vi.fn().mockImplementation(() => {
      // Check if test set up a localStorage session
      const stored = localStorage.getItem("redcap-session");
      if (stored) {
        try {
          const session = JSON.parse(stored);
          return Promise.resolve({
            data: {
              session: {
                access_token: session.token,
                user: {
                  id: 'test-user-id',
                  email: session.email,
                  user_metadata: { name: session.name },
                },
              },
            },
            error: null,
          });
        } catch {
          // Invalid JSON, return no session
        }
      }
      return Promise.resolve({ data: { session: null }, error: null });
    }),
    signUp: vi.fn().mockImplementation(({ email, password, options }) => {
      // Simulate successful registration
      return Promise.resolve({
        data: {
          user: {
            id: 'test-user-id',
            email,
            user_metadata: options?.data || {},
          },
          session: {
            access_token: 'test-token',
            user: {
              id: 'test-user-id',
              email,
              user_metadata: options?.data || {},
            },
          },
        },
        error: null,
      });
    }),
    signInWithPassword: vi.fn().mockImplementation(({ email, password }) => {
      // Simulate login - fail for specific test email, succeed for others
      if (email === 'nobody@example.com') {
        return Promise.resolve({
          data: { user: null, session: null },
          error: { message: 'No account found for this email address.' },
        });
      }
      
      return Promise.resolve({
        data: {
          user: {
            id: 'test-user-id',
            email,
            user_metadata: { name: 'Test User' },
          },
          session: {
            access_token: 'test-token',
            user: {
              id: 'test-user-id',
              email,
              user_metadata: { name: 'Test User' },
            },
          },
        },
        error: null,
      });
    }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    onAuthStateChange: vi.fn().mockReturnValue({
      data: {
        subscription: {
          unsubscribe: vi.fn(),
        },
      },
    }),
  },
});

// Create the mock client
const mockSupabaseClient = createMockSupabaseClient();

// Mock the Supabase client module
vi.mock('./supabaseClient', () => ({
  supabase: mockSupabaseClient,
}));

// Mock backend hooks to prevent API calls in tests
vi.mock('./backendHooks', () => ({
  useBackendUser: vi.fn().mockReturnValue({ user: null, loading: false, error: null }),
  useBackendUserProgress: vi.fn().mockReturnValue({ progress: null, loading: false, error: null, refresh: vi.fn() }),
  useBackendCourses: vi.fn().mockReturnValue({ courses: [], loading: false, error: null }),
  useBackendCourse: vi.fn().mockReturnValue({ course: null, loading: false, error: null }),
  useBackendChapterLessons: vi.fn().mockReturnValue({ lessons: [], loading: false, error: null }),
  useBackendLesson: vi.fn().mockReturnValue({ lesson: null, loading: false, error: null }),
  useBackendLessonProblems: vi.fn().mockReturnValue({ problems: [], loading: false, error: null }),
  useBackendStreak: vi.fn().mockReturnValue({ streak: null, loading: false, error: null, refresh: vi.fn() }),
}));

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = () => {};
  
  // Reset all mocks before each test
  mockSupabaseClient.auth.getSession.mockClear();
  mockSupabaseClient.auth.signUp.mockClear();
  mockSupabaseClient.auth.signInWithPassword.mockClear();
  mockSupabaseClient.auth.signOut.mockClear();
});

afterEach(() => {
  cleanup();
});

