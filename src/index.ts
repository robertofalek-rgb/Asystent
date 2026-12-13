import type { Env } from "./env";
import { handleChatRequest } from "./routes/chat";
import { HttpError, jsonResponse } from "./utils/errors";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/health" && request.method === "GET") {
      return jsonResponse({ status: "ok", service: "astra" });
    }

    if (pathname === "/api/chat") {
      try {
        return await handleChatRequest(request, env);
      } catch (error) {
        if (error instanceof HttpError) {
          return jsonResponse({ error: { code: error.code, message: error.message } }, error.status);
        }

        console.error("Unhandled request error", error);
        return jsonResponse({ error: { code: "internal_error", message: "An unexpected error occurred." } }, 500);
      }
    }

    return jsonResponse({ error: { code: "not_found", message: "Route not found." } }, 404);
  }
};
