import { describe, it, expect } from "vitest";
import { signUpSchema, loginSchema, resetPasswordSchema } from "./auth";

describe("signUpSchema", () => {
  it("accepts a valid signup payload", () => {
    const result = signUpSchema.safeParse({
      email: "sam@example.com",
      password: "Password1",
      nickname: "Sam",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password without an uppercase letter", () => {
    const result = signUpSchema.safeParse({
      email: "sam@example.com",
      password: "password1",
      nickname: "Sam",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password without a number", () => {
    const result = signUpSchema.safeParse({
      email: "sam@example.com",
      password: "Password",
      nickname: "Sam",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = signUpSchema.safeParse({
      email: "not-an-email",
      password: "Password1",
      nickname: "Sam",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a nickname with invalid characters", () => {
    const result = signUpSchema.safeParse({
      email: "sam@example.com",
      password: "Password1",
      nickname: "Sam <script>",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts a valid login payload", () => {
    const result = loginSchema.safeParse({ email: "sam@example.com", password: "anything" });
    expect(result.success).toBe(true);
  });

  it("rejects a missing password", () => {
    const result = loginSchema.safeParse({ email: "sam@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("enforces the same password strength rules as signup", () => {
    expect(resetPasswordSchema.safeParse({ password: "weak" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "Strong1Password" }).success).toBe(true);
  });
});
