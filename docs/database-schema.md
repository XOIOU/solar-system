# Схема базы данных — Solar System

СУБД: PostgreSQL 15+.
Имя базы данных: `solar_system`.
ORM: SQLAlchemy 2.x.

## Общая структура

База состоит из четырёх таблиц:
- `users` — зарегистрированные пользователи.
- `planets` — справочник небесных тел (Солнце и 8 планет).
- `user_notes` — заметки пользователей к небесным телам.
- `user_favorites` — избранные небесные тела пользователя.

## Таблица `users`

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | SERIAL | PRIMARY KEY | Уникальный идентификатор пользователя |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL, INDEX | Электронная почта |
| `username` | VARCHAR(100) | UNIQUE, NOT NULL, INDEX | Имя пользователя |
| `hashed_password` | VARCHAR(255) | NOT NULL | Хеш пароля (bcrypt) |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Дата и время регистрации |

## Таблица `planets`

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | VARCHAR(50) | PRIMARY KEY | Строковый идентификатор (`sun`, `mercury` ... `neptune`) |
| `name` | VARCHAR(100) | NOT NULL | Название на русском |
| `type` | VARCHAR(20) | NOT NULL | Тип тела: `star` или `planet` |
| `color` | VARCHAR(20) | NOT NULL | Базовый цвет для 3D-сцены |
| `texture` | VARCHAR(255) | NOT NULL | Путь к файлу текстуры |
| `radius` | FLOAT | NOT NULL | Радиус сферы в условных единицах |
| `orbit_radius` | FLOAT | NOT NULL | Радиус орбиты в условных единицах |
| `speed` | FLOAT | NOT NULL | Относительная орбитальная скорость |
| `rotation_speed` | FLOAT | NOT NULL | Скорость вращения вокруг оси |
| `axial_tilt` | FLOAT | NOT NULL | Наклон оси в радианах |
| `description` | TEXT | NOT NULL | Краткое описание |
| `has_rings` | BOOLEAN | NOT NULL, DEFAULT false | Наличие колец (Сатурн) |
| `diameter` | VARCHAR(100) | NULL | Диаметр |
| `distance_from_sun` | VARCHAR(100) | NULL | Расстояние от Солнца |
| `orbital_period` | VARCHAR(100) | NULL | Период обращения |
| `day_length` | VARCHAR(100) | NULL | Продолжительность суток |
| `temperature` | VARCHAR(150) | NULL | Температурный режим |
| `moons` | VARCHAR(150) | NULL | Спутники |
| `gravity` | VARCHAR(100) | NULL | Ускорение свободного падения |
| `facts` | TEXT[] | NULL | Массив интересных фактов |

## Таблица `user_notes`

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | SERIAL | PRIMARY KEY | Идентификатор заметки |
| `user_id` | INTEGER | FOREIGN KEY → users.id, ON DELETE CASCADE | Автор заметки |
| `planet_id` | VARCHAR(50) | FOREIGN KEY → planets.id, ON DELETE CASCADE | К какому телу относится |
| `text` | TEXT | NOT NULL | Текст заметки |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Дата создания |
| `updated_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Дата последнего изменения |

## Таблица `user_favorites`

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | SERIAL | PRIMARY KEY | Идентификатор записи |
| `user_id` | INTEGER | FOREIGN KEY → users.id, ON DELETE CASCADE | Пользователь |
| `planet_id` | VARCHAR(50) | FOREIGN KEY → planets.id, ON DELETE CASCADE | Избранное тело |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Дата добавления |

Дополнительное ограничение: `UNIQUE (user_id, planet_id)` — одна планета не может быть добавлена в избранное дважды одним пользователем.

## Связи

- `users` 1 → N `user_notes` (при удалении пользователя его заметки удаляются).
- `users` 1 → N `user_favorites` (при удалении пользователя избранное удаляется).
- `planets` 1 → N `user_notes`.
- `planets` 1 → N `user_favorites`.