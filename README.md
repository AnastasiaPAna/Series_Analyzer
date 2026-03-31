# Series Analyzer

Series Analyzer — це fullstack-застосунок для роботи з серіалами.  
Проєкт складається з backend (Spring Boot) та frontend (Next.js).

## Функціонал

- перегляд списку серіалів
- перегляд деталей серіалу
- створення серіалу
- редагування серіалу
- видалення серіалу

## Фільтрація

- пошук по назві або жанру
- фільтр за жанром
- фільтр за роком
- пагінація

## Технології

### Backend
- Java 21
- Spring Boot
- PostgreSQL
- Liquibase

### Frontend
- Next.js
- React
- TypeScript

## Запуск backend

1. Створити БД:
```sql
CREATE DATABASE series_analyzer;

2. Запустити
  
mvn spring-boot:run

Backend:

http://localhost:9090
Запуск frontend
cd series-frontend
npm install
npm run dev

Frontend:

http://localhost:3000

Налаштування

Файл:

series-frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:9090
Сторінки
/series
/series/new
/series/[id]

Feature branch update