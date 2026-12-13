import type { Env } from "../env";
import { parseChatRequest } from "../schemas/chat";
import { createReply } from "../services/openai";
import { classifyMessage } from "../services/workers-ai";
import { assertAuthorized } from "../utils/auth";
import { HttpError, jsonResponse } from "../utils/errors";

export async function handleChatRequest(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ error: { code: "method_not_allowed", message: "Use POST for this endpoint." } }, 405);
  }

  await assertAuthorized(request, env.ASTRA_API_TOKEN);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "invalid_json", "Request body must be valid JSON.");
  }

  const { messages } = parseChatRequest(body);
  const lastMessage = messages[messages.length - 1];
  const category = await classifyMessage(lastMessage.content, env);
  const reply = await createReply(messages, env);

  return jsonResponse({ reply, category });
}
