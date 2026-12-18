# Telegram Archive

Стартовый проект Cloudflare Workers + Telegram Bot API.

## Ограничения API

Этот проект сохраняет только те обновления, которые Telegram доставляет боту. Он **не** получает всю историю личного аккаунта, не читает произвольные личные диалоги, группы и каналы по желанию владельца и не восстанавливает сообщения, отправленные до подключения. Для этого обычного Bot API недостаточно; архитектуру и допустимые сценарии доступа нужно определить отдельно.

## Подготовка

1. Создать Cloudflare Worker с именем `telegram-archive`.
2. Создать D1 database с именем `telegram-archive-db`.
3. Выполнить `schema.sql` в D1.
4. В `wrangler.toml` заменить `REPLACE_WITH_D1_DATABASE_ID` на реальный ID базы.
5. Добавить Worker secrets:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_WEBHOOK_SECRET` (случайная строка 1–256 символов)
6. После публикации Worker установить webhook Telegram на `https://ВАШ-WORKER.workers.dev/webhook`, передав тот же secret token.

## GitHub Actions

Для автоматического деплоя добавьте в GitHub repository secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Workflow использует Wrangler. Данные секреты не следует публиковать в репозитории или отправлять в чат.

## Проверка

Откройте `/health` у опубликованного Worker. Ожидается JSON `{"ok":true,"service":"telegram-archive"}`.

Это стартовый шаблон, а не подтверждение развёртывания или работоспособности в вашем аккаунте.
