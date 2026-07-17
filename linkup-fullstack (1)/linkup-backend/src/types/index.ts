export type Mood = "great" | "okay" | "low" | "struggling";

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiSuccess<T> {
  data: T;
}

export interface SessionUser {
  id: string;
  email: string;
  emailVerified: boolean;
  role: "USER" | "MODERATOR" | "ADMIN";
  profile: {
    id: string;
    nickname: string;
    bio: string | null;
    avatarUrl: string | null;
    interests: string[];
    moodStreak: number;
  } | null;
}
