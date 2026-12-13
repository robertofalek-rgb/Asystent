import { describe, expect, it, vi } from "vitest";
import type { Env } from "../src/env";
import worker from "../src/index";

function makeEnv(): Env {
  return {
    OPENAI_API_KEY: "test-key",
    ASTRA_API_TOKEN: "test-api-token",
    OPENAI_MODEL: "test-model",
    WORKERS_AI_MODEL: "test-classifier",
    AI: {
      run: vi.fn().mockResolvedValue({ response: "question" })
    }
  };
}

describe("ASTRA API", () => {
  it("returns health status", async () => {
    const response = await worker.fetch(new Request("https://astra.test/health"), makeEnv());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok", service: "astra" });
  });

  it("rejects malformed chat requests before calling providers", async () => {
    const env = makeEnv();
    const response = await worker.fetch(new Request("https://astra.test/api/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer test-api-token"
      },
      body: JSON.stringify({ messages: [] })
    }), env);

    expect(response.status).toBe(400);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated chat requests before calling providers", async () => {
    const env = makeEnv();
    const response = await worker.fetch(new Request("https://astra.test/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] })
    }), env);

    expect(response.status).toBe(401);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  it("classifies a message and returns the OpenAI reply", async () => {
    const env = makeEnv();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: "Hello from ASTRA." } }]
    }), { status: 200, headers: { "content-type": "application/json" } }));

    try {
      const response = await worker.fetch(new Request("https://astra.test/api/chat", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer test-api-token"
        },
        body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] })
      }), env);

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ reply: "Hello from ASTRA.", category: "question" });
      expect(env.AI.run).toHaveBeenCalledOnce();
      expect(fetchMock).toHaveBeenCalledOnce();
    } finally {
      fetchMock.mockRestore();
    }
  });
});
