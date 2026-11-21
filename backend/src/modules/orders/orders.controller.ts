import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../utils/AppError";
import * as ordersService from "./orders.service";

export async function listMine(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.authUser) throw new AppError(401, "Для просмотра заказов нужно войти в аккаунт");
    res.json(await ordersService.listOrdersForUser(req.authUser.id));
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const input = req.authUser?.email
      ? { ...req.body, email: req.authUser.email }
      : req.body;
    res.status(201).json(await ordersService.createOrder(input, req.authUser?.id));
  } catch (error) {
    next(error);
  }
}
