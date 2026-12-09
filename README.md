# KramSetu — Intelligent Task Prioritization & Smart Planning System

**KramSetu** (*Bridge of Order / Sequence*) is a full-stack task management, dynamic priority scheduling, smart reminder suggestion, and category-aware action-planning web application built with **Java 24**, **Spring Boot 3.2.0**, **Spring Security**, **Spring Data JPA (Hibernate)**, **MySQL**, and a custom **HTML5 / CSS3 / Vanilla JavaScript** frontend.

---

## System Overview & Core Intelligence

Unlike static to-do lists that treat every entry equally, **KramSetu** evaluates urgency and importance together to rank tasks and assist execution:

1. **Dynamic Priority Engine (`PriorityCalculator`):**
   - Parses task deadlines (`yyyy-MM-dd` from HTML date inputs or `dd-MM-yyyy`) and computes remaining days from the current date using `ChronoUnit.DAYS.between(LocalDate.now(), deadlineDate)`.
   - Combines deadline proximity (`daysLeft`) with task `importance` to classify tasks into **`HIGH`**, **`MEDIUM`**, or **`LOW`** on both task creation (`POST /api/tasks`) and task update (`PUT /api/tasks/{id}`).
   - Safely falls back to `LOW` when no deadline is provided or `MEDIUM` on date parse exceptions.
2. **Smart Reminder Service (`ReminderService`):**
   - Suggests context-aware reminder slots based on whether a task is overdue/due today, due tomorrow, due later, or has no deadline paired with high/standard importance.
   - Filters incomplete tasks (`status` not equal to `COMPLETED`, case-insensitive) due today or tomorrow via `GET /api/tasks/reminders/due`.
3. **Smart Action Plan Generator (`SmartPlanService`):**
   - Inspects `category`, `name`, and `description` to return tailored execution steps (`POST /api/tasks/smart-plan`):
     - **`TRAVEL_TRIP_PLAN`**: Checklist covering tickets/bookings/IDs, route & weather packing, medical/payment/emergency backup, and departure/return verification.
     - **`STUDENT_ASSIGNMENT_PLAN`**: Structured workflow covering requirements/deadline review, outline creation, implementation/edge-case verification, and final formatting/submission review.
     - **`GENERAL_REMINDER_PLAN`**: Default two-step execution plan aligned with the suggested reminder.

---

## Architecture & OOP Design Highlights

- **Layered Spring Boot Architecture:** `Controller` (`AuthController`, `TaskController`) → `Service` (`PriorityCalculator`, `ReminderService`, `SmartPlanService`) → `Repository` (`UserRepository`, `TaskRepository`) → `MySQL` (`time_management_db`), backed by centralized error handling in `GlobalExceptionHandler` and `ResourceNotFoundException`.
- **OOP Inheritance & Encapsulation:** `BaseEntity` (`@MappedSuperclass`) provides shared `id` and `createdAt` fields inherited by both `Task` and `User` entities.
- **Security & Configuration Hygiene:** Uses `BCryptPasswordEncoder` for password hashing, strips passwords before returning user objects, and reads database credentials from environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) in `application.properties` with `spring.jpa.open-in-view=false`.

---

## Tech Stack

- **Backend:** Java 24, Spring Boot 3.2.0, Spring Web, Spring Data JPA (Hibernate), Spring Security
- **Database:** MySQL Server (`time_management_db`), HikariCP connection pool
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` REST API integration, `localStorage` session & category preferences)
- **Testing:** JUnit 5 (`PriorityCalculatorTest`)
- **Build & Version Control:** Maven, Git, GitHub

---

## REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Validates name, email, and password; normalizes email; prevents duplicate registrations (`409 CONFLICT`); hashes password with BCrypt.
- `POST /api/auth/login` — Authenticates normalized email and raw password against BCrypt hash (`401 UNAUTHORIZED` on mismatch).
- `GET /api/auth/users` — Returns registered users with password fields cleared.

### Tasks, Reminders & Smart Plans (`/api/tasks`)
- `GET /api/tasks` — Lists tasks with optional query filters: `email`, `status`, `priority`, `category`.
- `GET /api/tasks/{id}` — Fetches a single task by ID or throws `ResourceNotFoundException` (`404 NOT FOUND`).
- `POST /api/tasks` — Calculates priority via `PriorityCalculator` and persists the new task in MySQL.
- `PUT /api/tasks/{id}` — Updates task fields, recalculates priority, and saves changes.
- `PUT /api/tasks/{id}/add-time?minutes=10` — Increments `timeSpentMinutes` for focused work tracking.
- `PUT /api/tasks/{id}/status?status=...` — Updates task status (`PENDING`, `IN_PROGRESS`, `COMPLETED`).
- `DELETE /api/tasks/{id}` — Deletes a task by ID (`404 NOT FOUND` if absent).
- `POST /api/tasks/suggest-reminder` — Returns suggested reminder text for a task payload.
- `GET /api/tasks/reminders/due` — Returns non-completed tasks due on or before tomorrow (optional `email` filter).
- `POST /api/tasks/smart-plan` — Generates category-aware plan steps and suggested reminder timing.

---

## Local Setup & Running

### Prerequisites
- JDK 17+ (**Java 24** recommended)
- Apache Maven
- MySQL Server running locally

### Steps
1. Clone the repository:
   ```bash
   git clone [https://github.com/aryanchaubey-oops/TimeManagementSystem.git](https://github.com/aryanchaubey-oops/TimeManagementSystem.git)
   cd TimeManagementSystem
