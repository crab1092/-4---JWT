import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';
import { CredentialsDto } from './dto';
import { Role, User } from './user.entity';

export type SessionUser = Pick<User, 'id' | 'email' | 'role'>;

function publicUser(user: User): SessionUser {
  return { id: user.id, email: user.email, role: user.role };
}

@Injectable()
export class AuthService {
  private readonly fallbackHash = bcrypt.hash('local-invalid-login', 10);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: CredentialsDto, role: Role = 'user') {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException('Пароль не должен превышать 72 байта');
    }
    const record = this.users.create({
      email: dto.email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(dto.password, 10),
      role,
    });
    try {
      return publicUser(await this.users.save(record));
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError.code === '23505') {
        throw new ConflictException('Email уже зарегистрирован');
      }
      throw error;
    }
  }

  async validateCredentials(email: string, password: string) {
    if (typeof email !== 'string' || email.length > 254 ||
        typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) return null;
    const user = await this.users.createQueryBuilder('account')
      .addSelect('account.passwordHash')
      .where('account.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
    const valid = await bcrypt.compare(password, user?.passwordHash ?? await this.fallbackHash);
    return user && valid ? publicUser(user) : null;
  }

  async userById(id: number) {
    const user = await this.users.findOneBy({ id });
    return user ? publicUser(user) : null;
  }

  async token(user: SessionUser) {
    return { access_token: await this.jwt.signAsync({ sub: user.id }), token_type: 'Bearer' };
  }
}
