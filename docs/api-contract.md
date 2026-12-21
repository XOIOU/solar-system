# Контракт REST API — Solar System

Базовый URL для локальной разработки: `http://localhost:8000`.
Формат обмена: JSON (UTF-8).
Именование полей в JSON: camelCase (конвертируется на бэкенде через Pydantic `alias_generator=to_camel`).

## Публичные эндпоинты

### Проверка состояния сервера

`GET /api/health`

Ответ `200 OK`:

```json
{
  "status": "ok"
}