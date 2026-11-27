import type { NextFunction, Request, Response } from "express";

import type { AuthenticatedUser } from "../types/auth";
import { AppError } from "../utils/AppError";
import { syncApplicationUser, verifySupabaseAccessToken } from "../modules/auth/auth.service";

async function readAuthenticatedUser(req: Request): Promise<AuthenticatedUser | undefined> {
  const authorization = req.header("authorization");
  if (!authorization) return undefined;

  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new AppError(401, "Передайте токен в заголовке Authorization: Bearer <token>");

  const authUser = await verifySupabaseAccessToken(match[1]);
  const profile = await syncApplicationUser(authUser);

  return {
    id: profile.id,
    supabaseUid: profile.supabaseUid ?? authUser.id,
    email: profile.email,
    fullName: profile.fullName,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl ?? null,
    role: profile.role,
  };
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    req.authUser = await readAuthenticatedUser(req);
    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await readAuthenticatedUser(req);
    if (!user) throw new AppError(401, "Для этого действия нужно войти в аккаунт");
    req.authUser = user;
    next();
  } catch (error) {
    next(error);
  }
}
