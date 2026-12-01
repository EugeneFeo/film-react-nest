# FILM!

## Установка

### PostgreSQL

Установите PostgreSQL, скачав дистрибутив с официального сайта или с помощью пакетного менеджера вашей ОС.

Запустите PostgreSQL.

Подключитесь к PostgreSQL под пользователем с правами администратора:

```bash
psql -d postgres
```

Создайте пользователя и базу данных:

```sql
CREATE USER prac WITH PASSWORD 'prac';
CREATE DATABASE prac OWNER prac;
```

Подключитесь к созданной базе данных:

```sql
\c prac
```

Подключите расширение для генерации UUID:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

Выйдите из PostgreSQL:

```sql
\q
```

Из корневой папки проекта выполните создание таблиц:

```bash
sed -n '/^create table public.films/,$p' backend/test/prac.init.sql | psql -v ON_ERROR_STOP=1 -d prac
```

Импортируйте данные фильмов и сеансов:

```bash
psql -U prac -d prac -v ON_ERROR_STOP=1 -f backend/test/prac.films.sql
psql -U prac -d prac -v ON_ERROR_STOP=1 -f backend/test/prac.shedules.sql
```

### Бэкенд

Перейдите в папку с исходным кодом бэкенда:

```bash
cd backend
```

Установите зависимости:

```bash
npm ci
```

Создайте файл `.env` из примера `.env.example`:

```bash
cp .env.example .env
```

Параметры окружения:

- `DATABASE_DRIVER` — тип драйвера СУБД (`postgres`).
- `DATABASE_URL` — адрес PostgreSQL (`postgresql://127.0.0.1:5432/prac`).
- `DATABASE_USERNAME` — имя пользователя базы данных (`prac`).
- `DATABASE_PASSWORD` — пароль пользователя базы данных (`prac`).
- `PORT` — порт сервера (`3000`).
- `DEBUG` — настройки отладки.

PostgreSQL должна быть установлена и запущена.

Запустите бэкенд:

```bash
npm run start:dev
```

Для проверки отправьте тестовый запрос:

```bash
curl http://localhost:3000/api/afisha/films
```

### Фронтенд

В отдельном терминале из корневой папки проекта выполните:

```bash
cd frontend
npm ci
npm run dev
```

Откройте приложение в браузере:

http://localhost:5173/

### Проверка кода

Из папки `backend` выполните:

```bash
npm run build
npm run lint
```

Для автоматического исправления ошибок ESLint:

```bash
npm run lint:fix
```
