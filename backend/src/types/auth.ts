export interface AuthenticatedUser {
  id: number;
  supabaseUid: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl?: string | null;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}
