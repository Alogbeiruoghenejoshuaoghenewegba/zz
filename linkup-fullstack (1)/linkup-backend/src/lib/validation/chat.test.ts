import { describe, it, expect } from "vitest";
import { sendMessageSchema, listMessagesQuerySchema } from "./chat";

describe("sendMessageSchema", () => {
  it("accepts a message with no sessionId (starts a new session)", () => {
    const result = sendMessageSchema.safeParse({ content: "Hey Link" });
    expect(result.success).toBe(true);
  });

  it("accepts a message with a valid mood", () => {
    const result = sendMessageSchema.safeParse({ content: "Hi", mood: "low" });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid mood value", () => {
    const result = sendMessageSchema.safeParse({ content: "Hi", mood: "furious" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty message", () => {
    const result = sendMessageSchema.safeParse({ content: "" });
    expect(result.success).toBe(false);
  });

  it("rejects a message over 4000 characters", () => {
    const result = sendMessageSchema.safeParse({ content: "a".repeat(4001) });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed sessionId", () => {
    const result = sendMessageSchema.safeParse({ content: "Hi", sessionId: "not-a-uuid" });
    expect(result.success).toBe(false);
  });
});

describe("listMessagesQuerySchema", () => {
  it("defaults limit to 30 when omitted", () => {
    const result = listMessagesQuerySchema.parse({});
    expect(result.limit).toBe(30);
  });

  it("coerces a string limit into a number", () => {
    const result = listMessagesQuerySchema.parse({ limit: "10" });
    expect(result.limit).toBe(10);
  });

  it("rejects a limit above 100", () => {
    const result = listMessagesQuerySchema.safeParse({ limit: "500" });
    expect(result.success).toBe(false);
  });
});
