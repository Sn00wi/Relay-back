import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services';
import { AppError } from '../errors/AppError';


export class AuthController{
  constructor(private readonly authService: AuthService) {}

  login = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new AppError(400, 'Request body must be a JSON object');
      }
      
      const { login, password } = req.body
      
      if (typeof login !== 'string' || typeof password !== 'string' || !login.trim() || !password) {
        throw new AppError(400, 'Invalid login or password');
      }
      
      const result = await this.authService.login(login.trim(), password);
      
      res.status(200).json(result)
    } catch (err) {
      next(err)
    }
  }
  
  registration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new AppError(400, 'Request body must be a JSON object');
      }
    
      const { email, phoneNumber, password, nickName, userName } = req.body;
    
      if (
        (email !== undefined && typeof email !== 'string') ||
        (phoneNumber !== undefined && typeof phoneNumber !== 'string') ||
        typeof password !== 'string' ||
        typeof nickName !== 'string' ||
        typeof userName !== 'string'
      ) {
        throw new AppError(400, 'email, password, nickName and userName must be strings');
      }
    
      if (!password || !nickName.trim() || !userName.trim()) {
        throw new AppError(400, 'fields password, nickName and userName are required and cannot be empty');
      }
    
      await this.authService.registration({email, password, phoneNumber, nickName: nickName.trim(), userName: userName.trim()});

        res.status(201).json({ message: 'Registration successful' });
      } catch (err) {
        next(err);
      }
  }
}