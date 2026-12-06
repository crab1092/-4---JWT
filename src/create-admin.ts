import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { validate } from 'class-validator';
import { AppModule } from './app';
import { AuthService } from './auth/auth.service';
import { CredentialsDto } from './auth/dto';

async function main() {
  const email = process.argv[2];
  const password = process.env.ADMIN_PASSWORD;
  const dto = Object.assign(new CredentialsDto(), { email, password });
  if ((await validate(dto)).length) throw new Error('Set ADMIN_PASSWORD and provide a valid admin email');
  const context = await NestFactory.createApplicationContext(AppModule, { logger: false });
  try {
    const user = await context.get(AuthService).register(dto, 'admin');
    console.log(`Создан администратор #${user.id}`);
  } finally {
    await context.close();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Не удалось создать администратора');
  process.exitCode = 1;
});
