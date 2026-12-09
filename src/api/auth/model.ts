export interface AuthUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}
