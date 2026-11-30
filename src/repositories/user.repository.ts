import { AppError } from '../errors/AppError';
import { Prisma, PrismaClient, User } from '../generated/prisma/client';

export type CreateUserData = {
  email?: string;
  phoneNumber?: string;
  passwordHash: string;
  nickName: string;
  userName: string;
  avatarKey?: string | null;
};

export type UpdateUserData = Partial<Pick<User, 'nickName' | 'email' | 'avatarKey' | 'phoneNumber'>>;
export type PhoneUserData = Pick<User, 'id' | 'phoneNumber' | 'userName' | 'nickName' | 'avatarKey'>[];

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findByUserName(userName: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByUserNickName(nickName: string): Promise<User[]>
  findByPhoneNumbers(numbers: string[], currentUserId: string): Promise<PhoneUserData>
  // Частичное обновление разрешенных данных профиля пользователя
  update(id: string, data: UpdateUserData): Promise<User>
  create(data: CreateUserData): Promise<User>
  delete(id: string): Promise<User>
}

//PrismaUserRepository реализует UserRepository, проверка наличия методов и совместимость их типов
export class PrismaUserRepository implements UserRepository{
  //позволяет использовать методы prisma 
  constructor(private readonly prisma: PrismaClient) {}

  // поиск в бд по email, возвращает пользователя если он есть в базе или null если нет
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByUserName(userName: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { userName } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByUserNickName(nickName: string): Promise<User[]> {
    return this.prisma.user.findMany({where: {nickName}})
  }

  async findByPhoneNumbers(numbers: string[], currentUserId: string): Promise<PhoneUserData> {
    return this.prisma.user.findMany({
      select: { id: true, phoneNumber: true, nickName: true, userName: true, avatarKey: true, },
      where: { phoneNumber: { in: numbers }, id: { not: currentUserId } }
    })
  }
  
  async create(data: CreateUserData): Promise<User> {
    try {
       return await this.prisma.user.create({ data });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new AppError(409, "Email, username or phone number is already taken.")
        }
      }
    throw error;
    }
  }

  async delete(id: string): Promise<User> {
    try {
      return await this.prisma.user.delete({where: {id}})
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          throw new AppError(404, "user not found")
        }
      }
      throw error
    }
  }
  
  async update(id: string, data: UpdateUserData): Promise<User> {
    try {
      return await this.prisma.user.update({ where: { id }, data })  
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          throw new AppError(404, "user not found")
        } else if (error.code === "P2002") {
          throw new AppError(409, "Email, username or phone number is already taken.")
        }
      }
    
      throw error
    }
  }
}

