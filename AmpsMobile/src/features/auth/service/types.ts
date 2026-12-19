export type UserRole = "Technician" | "Admin";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthSession = {
  accessToken: string;
  /** ISO 8601 UTC timestamp after which the access token is no longer valid. */
  expiresAt: string;
  user: AuthUser;
};

export type SignInCredentials = {
  email: string;
  password: string;
};

export type AuthStatus = "loading" | "signedIn" | "signedOut";

export type AuthApi = {
  signIn(credentials: SignInCredentials): Promise<AuthSession>;
  /** Best effort: local sign-out never depends on it. */
  signOut?(session: AuthSession): Promise<void>;
};

export type SessionStorage = {
  load(): Promise<AuthSession | null>;
  save(session: AuthSession): Promise<void>;
  clear(): Promise<void>;
};
