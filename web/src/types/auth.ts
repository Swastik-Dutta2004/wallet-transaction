export type UserRole = "user" | "admin" | "merchant";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: UserRole;
}
