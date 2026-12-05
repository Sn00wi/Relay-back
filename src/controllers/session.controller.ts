import { Request, Response, NextFunction } from "express";
import { SessionService } from "../services";
import { AppError } from "../errors/AppError";

export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = res.locals.sessionToken;

      if (!token) {
        throw new AppError(401, "Session token is missing");
      }

      await this.sessionService.logout(token);

      res.status(200).json({ message: "logout is success" });
    } catch (err) {
      next(err);
    }
  };
}
