import { Body, Controller, Get, HttpCode, Module, Post, Req, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService, SessionUser } from './auth.service';
import { CredentialsDto } from './dto';
import { JwtAuthGuard, JwtStrategy, LocalAuthGuard, LocalStrategy, Roles, RolesGuard, jwtSecret, tokenOptions } from './guards';
import { User } from './user.entity';

@ApiTags('auth')
@Controller('auth')
class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Зарегистрироваться с ролью user' })
  register(@Body() dto: CredentialsDto) { return this.auth.register(dto); }

  @Post('login')
  @HttpCode(200)
  @UseGuards(LocalAuthGuard)
  @ApiBody({ type: CredentialsDto })
  @ApiOperation({ summary: 'Войти и получить JWT' })
  login(@Req() request: { user: SessionUser }) { return this.auth.token(request.user); }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить собственный профиль' })
  @UseGuards(JwtAuthGuard)
  me(@Req() request: { user: SessionUser }) { return request.user; }

  @Get('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Проверить доступ администратора' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  admin(@Req() request: { user: SessionUser }) { return request.user; }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: jwtSecret(config),
        signOptions: { ...tokenOptions, algorithm: 'HS256', expiresIn: '30m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy, LocalAuthGuard, JwtAuthGuard, RolesGuard],
  exports: [AuthService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
