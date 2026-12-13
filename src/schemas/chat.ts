import { HttpError } from "../utils/errors";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatRequest = {
  messages: ChatMessage[];
};

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 8_000;

export function parseChatRequest(value: unknown): ChatRequest {
  if (!value || typeof value !== "object" || !("messages" in value)) {
    throw new HttpError(400, "invalid_request", "Body must contain a messages array.");
  }

  const messages = value.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    throw new HttpError(400, "invalid_messages", `messages must contain 1-${MAX_MESSAGES} items.`);
  }

  const parsed = messages.map((message): ChatMessage => {
    if (!message || typeof message !== "object") {
      throw new HttpError(400, "invalid_message", "Each message must be an object.");
    }

    const { role, content } = message as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || content.trim().length === 0 || content.length > MAX_MESSAGE_LENGTH) {
      throw new HttpError(400, "invalid_message", "Each message needs a valid role and non-empty content of at most 8000 characters.");
    }

    return { role, content };
  });

  if (parsed[parsed.length - 1]?.role !== "user") {
    throw new HttpError(400, "invalid_conversation", "The final message must be from the user.");
  }

  return { messages: parsed };
}
