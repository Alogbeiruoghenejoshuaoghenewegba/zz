import { SupabaseClient } from "@supabase/supabase-js";
import { db } from "@/lib/db";
import { AppError, ConflictError } from "@/lib/utils/errors";
import type { SignUpInput, LoginInput, ForgotPasswordInput } from "@/lib/validation/auth";

export class AuthService {
  constructor(private supabase: SupabaseClient) {}

  async signUp({ email, password, nickname }: SignUpInput) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        data: { nickname },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes("already registered")) {
        throw new ConflictError("An account with that email already exists.");
      }
      throw new AppError(error.message, 400, "SIGNUP_FAILED");
    }

    if (!data.user) {
      throw new AppError("Sign up did not return a user.", 500, "SIGNUP_FAILED");
    }

    // Mirror the Supabase Auth user + create the app-level profile row.
    // Runs even before email verification so `/api/users/me` works immediately;
    // gate verified-only actions using `user.emailVerified` instead.
    await db.user.upsert({
      where: { id: data.user.id },
      create: { id: data.user.id, email },
      update: { email },
    });
    await db.profile.upsert({
      where: { userId: data.user.id },
      create: { userId: data.user.id, nickname },
      update: { nickname },
    });

    return {
      userId: data.user.id,
      email: data.user.email,
      needsEmailVerification: !data.session,
    };
  }

  async login({ email, password }: LoginInput) {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });

    if (error) {
      throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    await db.user.update({
      where: { id: data.user.id },
      data: { emailVerified: data.user.email_confirmed_at ? new Date(data.user.email_confirmed_at) : null },
    }).catch(() => {
      // user row may not exist yet if created outside signUp() (e.g. OAuth) — ignore
    });

    return {
      userId: data.user.id,
      email: data.user.email,
      session: data.session,
    };
  }

  async logout() {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw new AppError(error.message, 500, "LOGOUT_FAILED");
  }

  async forgotPassword({ email }: ForgotPasswordInput) {
    // Always resolve successfully regardless of whether the email exists,
    // to avoid leaking which emails are registered.
    await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    });
  }

  async resetPassword(password: string) {
    // Requires the user to already be in a "recovery" session
    // (established client-side after clicking the reset-password email link).
    const { error } = await this.supabase.auth.updateUser({ password });
    if (error) throw new AppError(error.message, 400, "RESET_FAILED");
  }

  async getCurrentUser() {
    const {
      data: { user },
    } = await this.supabase.auth.getUser();
    if (!user) return null;

    const profile = await db.user.findUnique({
      where: { id: user.id },
      include: { profile: true },
    });

    return { authUser: user, profile };
  }
}
