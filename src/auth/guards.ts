import { CanActivate, ExecutionContext, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy as JwtBase } from 'passport-jwt';
import { Strategy as LocalBase } from 'passport-local';
import { AuthService, SessionUser } from './auth.service';
import { Role } from './user.entity';

export const tokenOptions = { issuer: 'nest-backend-course', audience: 'catalog-api' };
const rolesMetadata = 'required-roles';

export function jwtSecret(config: ConfigService) {
  const secret = config.getOrThrow<string>('JWT_SECRET');
  if (Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET must contain at least 32 bytes');
  return secret;
}

export const Roles = (...roles: Role[]) => SetMetadata(rolesMetadata, roles);

@Injectable()
export class LocalStrategy extends PassportStrategy(LocalBase) {
  constructor(private readonly auth: AuthService) {
    super({ usernameField: 'email', passwordField: 'password' });
  }

  async validate(email: string, password: string) {
    const user = await this.auth.validateCredentials(email, password);
    if (!user) throw new UnauthorizedException('Неверные данные входа');
    return user;
  }
}

@Injectable()
export class JwtStrategy extends PassportStrategy(JwtBase) {
  constructor(config: ConfigService, private readonly auth: AuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret(config),
      algorithms: ['HS256'],
      ...tokenOptions,
    });
  }

  async validate(payload: { sub?: unknown }) {
    if (typeof payload.sub !== 'number' || !Number.isSafeInteger(payload.sub) ||
        payload.sub < 1 || payload.sub > 2_147_483_647) throw new UnauthorizedException();
    const user = await this.auth.userById(payload.sub);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}

@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const allowed = this.reflector.getAllAndOverride<Role[]>(rolesMetadata, [
      context.getHandler(), context.getClass(),
    ]);
    if (!allowed?.length) return true;
    const { user } = context.switchToHttp().getRequest<{ user?: SessionUser }>();
    return !!user && allowed.includes(user.role);
  }
}
