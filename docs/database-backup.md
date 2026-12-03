# Резервная копия базы (Supabase) — как открыть и восстановить

Копию каждую ночь делает `.github/workflows/database.yml`. Одна база на портал и детский сайт.
Хранится 30 дней: GitHub → Actions → «Database: keep awake and back up» → нужный запуск → внизу Artifacts.

В копии: схемы `public` (паспорта, комментарии, детские таблицы kids_*), `auth` (аккаунты), `storage` (описания файлов).
Самих вложенных файлов (Supabase Storage) в копии НЕТ.

## Открыть

1. Скачать артефакт (zip) и распаковать — внутри `living-things-db-ГГГГ-ММ-ДД.dump.gpg`.
2. Расшифровать (нужна фраза BACKUP_PASSPHRASE, gpg есть в Git Bash):
   `gpg --decrypt living-things-db-ГГГГ-ММ-ДД.dump.gpg > backup.dump`
3. Посмотреть, что внутри: `pg_restore --list backup.dump`

## Восстановить

Только вместе с Claude и только в новый или пустой проект — не поверх живой базы:
`pg_restore --no-owner --no-privileges --dbname "<строка подключения нового проекта>" backup.dump`
Схемы `auth` и `storage` в новом проекте Supabase уже есть: восстанавливать их данные осторожно,
`--data-only` для этих схем.
