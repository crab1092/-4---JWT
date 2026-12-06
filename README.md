# КТ 4. Аутентификация и авторизация с JWT

Приложение хранит учётные записи в PostgreSQL и хеширует пароль с помощью bcrypt. Passport проверяет данные входа и JWT. Доступ к маршруту администратора зависит от роли пользователя.

## Запуск

Нужны Node.js 24 и PostgreSQL. Создайте пустую базу `nest_kt4`, доступную вашему пользователю PostgreSQL. В этой папке скопируйте `.env.example` в `.env`, настройте `DATABASE_URL` и заполните `JWT_SECRET`. Чтобы получить случайный ключ, выполните `node -p "require('node:crypto').randomBytes(48).toString('hex')"` и вставьте результат в `.env`.

```powershell
npm ci
npm run build
npm run migration:run
npm start
```

Swagger UI — `http://127.0.0.1:3304/api`.

## Проверка

1. Отправьте `POST /auth/register` с телом `{"email":"student@example.test","password":"local-demo-password"}`. Ожидается `201`. В ответе будут ID, почта и роль `user`.
2. Отправьте те же данные на `POST /auth/login`. Скопируйте `access_token`. Если подставить неверный пароль, ожидается `401`.
3. В Swagger нажмите **Authorize** и вставьте токен. `GET /auth/me` с токеном вернёт профиль, а без токена — `401`. Для обычного пользователя `GET /auth/admin` вернёт `403`.
4. Для проверки доступа администратора задайте `ADMIN_PASSWORD` в переменной текущей оболочки и выполните `node dist/create-admin.js admin@example.test`. Войдите под администратором и отправьте `GET /auth/admin` с его токеном. Ожидается `200`.
