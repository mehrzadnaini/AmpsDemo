import { postApiV1AuthLogin, type LoginRequest, type LoginResponse } from "@api";
import { ApiError, toApiError } from "@utils";

import type { AuthApi, AuthSession } from "./types";

export type LoginResult = Awaited<ReturnType<typeof postApiV1AuthLogin<false>>>;

export type HttpAuthApiDeps = {
  login?: (options: { body: LoginRequest }) => Promise<LoginResult>;
};

function toSession(dto: LoginResponse): AuthSession {
  return {
    accessToken: dto.access_token,
    expiresAt: dto.expires_at,
    user: { id: dto.user.id, name: dto.user.name, email: dto.user.email, role: dto.user.role },
  };
}

export function createHttpAuthApi({ login = postApiV1AuthLogin }: HttpAuthApiDeps = {}): AuthApi {
  return {
    async signIn({ email, password }) {
      const result = await login({ body: { email, password } });
      if (result.error === undefined) {
        return toSession(result.data);
      }

      const error = toApiError(result);
      // On sign-in a 401 means wrong credentials, not an expired session.
      if (error.kind === "unauthorized") {
        throw new ApiError("unauthorized", "Invalid email or password.", error.status);
      }
      throw error;
    },
  };
}
