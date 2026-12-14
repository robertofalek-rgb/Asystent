import { HttpError } from "./errors";

async function tokensMatch(candidate: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [candidateHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected))
  ]);
  const candidateBytes = new Uint8Array(candidateHash);
  const expectedBytes = new Uint8Array(expectedHash);
  let difference = 0;

  for (let index = 0; index < candidateBytes.length; index += 1) {
    difference |= candidateBytes[index] ^ expectedBytes[index];
  }

  return difference === 0;
}

export async function assertAuthorized(request: Request, token: string): Promise<void> {
  if (!token) {
    throw new HttpError(500, "missing_configuration", "API authentication is not configured.");
  }

  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match || !(await tokensMatch(match[1], token))) {
    throw new HttpError(401, "unauthorized", "A valid bearer token is required.");
  }
}
