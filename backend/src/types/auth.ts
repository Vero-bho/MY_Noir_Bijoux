export interface AuthenticatedUser {
  id: number;
  supabaseUid: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}
