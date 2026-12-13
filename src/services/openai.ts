import type { ChatMessage } from "../schemas/chat";
import type { Env } from "../env";
import { HttpError } from "../utils/errors";

export async function createReply(messages: ChatMessage[], env: Env): Promise<string> {
  if (!env.OPENAI_API_KEY) {
    throw new HttpError(500, "missing_configuration", "OpenAI API key is not configured.");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      messages: [
        { role: "system", content: "You are ASTRA, a helpful personal AI assistant. Be clear, accurate, and concise." },
        ...messages
      ]
    })
  });

  if (!response.ok) {
    console.error("OpenAI request failed", { status: response.status });
    throw new HttpError(502, "openai_request_failed", "OpenAI could not complete the request.");
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("choices" in data) || !Array.isArray(data.choices)) {
    throw new HttpError(502, "openai_invalid_response", "OpenAI returned an invalid response.");
  }

  const content = data.choices[0]?.message?.content;
  if (typeof content !== "string") {
    throw new HttpError(502, "openai_invalid_response", "OpenAI returned an empty response.");
  }

  return content;
}
