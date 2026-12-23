# Oakridge Academy — School Management System

A full-stack School Management System built with **Java 21 + Spring Boot 3** (REST API & H2 JPA database) and **React + Vite**.

## Project Structure

- `backend/` — Spring Boot 3.4.1 REST API (`http://localhost:8080`)
  - Entities: `Student`, `Teacher`, `Course`, `Enrollment`, `AttendanceRecord`
  - Seeded with realistic initial school data via `DataSeeder`
  - H2 in-memory database (console available at `/h2-console`)
- `frontend/` — React + Vite UI (`http://localhost:5173`)
  - Proxies `/api/*` requests to `http://localhost:8080`
  - Views: Overview, Students, Faculty, Courses, Enrollments & Grades, Daily Attendance

## Running Locally

### 1. Start the Backend
```bash
cd backend
mvn spring-boot:run
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints
- `GET /api/dashboard/summary`
- `GET/POST/PUT/DELETE /api/students`
- `GET/POST/PUT/DELETE /api/teachers`
- `GET/POST/PUT/DELETE /api/courses`
- `GET/POST/PATCH/DELETE /api/enrollments`
- `GET /api/attendance`, `POST /api/attendance/bulk`
