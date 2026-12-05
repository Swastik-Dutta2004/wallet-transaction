export type UserRole = "user" | "admin" | "merchant";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: UserRole;
}
