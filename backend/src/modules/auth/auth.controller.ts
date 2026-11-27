import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";

export function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.authUser) throw new AppError(401, "Для просмотра профиля нужно войти в аккаунт");
    res.json({
      id: req.authUser.id,
      supabaseUid: req.authUser.supabaseUid,
      email: req.authUser.email,
      fullName: req.authUser.fullName,
      phone: req.authUser.phone,
      avatarUrl: req.authUser.avatarUrl ?? null,
      role: req.authUser.role,
    });
  } catch (error) {
    next(error);
  }
}
