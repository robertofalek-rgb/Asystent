export interface Env {
  OPENAI_API_KEY: string;
  ASTRA_API_TOKEN: string;
  OPENAI_MODEL: string;
  WORKERS_AI_MODEL: string;
  AI: {
    run(
      model: string,
      input: { messages: Array<{ role: "system" | "user"; content: string }> }
    ): Promise<{ response?: unknown }>;
  };
}
