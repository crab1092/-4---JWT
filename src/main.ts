import 'reflect-metadata';
import { createApp } from './app';

async function main() {
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT ?? 3304), process.env.HOST ?? '127.0.0.1');
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Не удалось запустить приложение');
  process.exitCode = 1;
});
