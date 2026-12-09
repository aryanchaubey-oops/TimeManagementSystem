# KramSetu — Time Management and Task Prioritization System

A full-stack web application built with **Java 24**, **Spring Boot 3.2.0**, **Spring Data JPA**, **MySQL**, and an **HTML/CSS/JavaScript** frontend to manage tasks, compute deadline/importance-based priorities, suggest smart reminders, and generate category-aware action plans.

---

## Key Features

- **User Authentication & Role-Based Access:** Registration and login backed by MySQL with BCryptPasswordEncoder and USER / ADMIN roles.
- **Task CRUD & Multi-Filter Search:** Create, view, update, track time (+10m), and delete tasks with filtering by user email, status, priority, and category.
- **Dynamic Priority Calculation (PriorityCalculator):** Calculates HIGH, MEDIUM, and LOW priority based on approaching deadlines and task importance.
- **Smart Reminder & Due Tasks (ReminderService):** Suggests reminder timing from deadline and importance, and exposes /api/tasks/reminders/due for upcoming/due tasks.
- **Smart Category Plan (SmartPlanService):** Generates structured checklists for Travel / Trip tasks and step-by-step execution plans for Student Assignment / Study tasks via /api/tasks/smart-plan.
- **Dashboard & Analytics:** Real-time summary of total, pending, and completed tasks, completion percentage, time spent, and category breakdown.

---

## Tech Stack

- **Backend:** Java 24, Spring Boot 3.2.0, Spring Web, Spring Data JPA (Hibernate), Spring Security
- **Database:** MySQL Server, HikariCP
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Build & Version Control:** Maven, Git, GitHub

---

## REST API Endpoints

- POST /api/auth/register - Register a new user
- POST /api/auth/login - Authenticate user credentials
- GET /api/tasks - Fetch tasks (supports email, status, priority, category query params)
- POST /api/tasks - Create a task with auto-calculated priority
- PUT /api/tasks/{id} - Update task details and recalculate priority
- PUT /api/tasks/{id}/add-time?minutes=10 - Log spent time in minutes
- DELETE /api/tasks/{id} - Delete a task
- POST /api/tasks/suggest-reminder - Suggest reminder timing for a task
- GET /api/tasks/reminders/due - Get due or upcoming incomplete tasks
- POST /api/tasks/smart-plan - Generate Travel trip checklist or Student Assignment plan

---

## Local Setup & Running

### Prerequisites
- JDK 17+ (Java 24 recommended)
- Maven
- MySQL Server running locally

### Steps
1. Clone https://github.com/aryanchaubey-oops/TimeManagementSystem.git and cd TimeManagementSystem
2. Update backend/src/main/resources/application.properties or set DB_URL, DB_USERNAME, and DB_PASSWORD for your local MySQL database (time_management_db).
3. Run mvn spring-boot:run inside the backend folder.
4. Open http://localhost:8080/ in your browser.

---

## Team & Role Distribution

- **Aryan Chaubey** (25SCSE1180223) - **Team Lead:** System architecture, PriorityCalculator, ReminderService, SmartPlanService, REST API & security configuration, and full-stack integration
- **Daman Pathak** (25SCSE1180298) - **Frontend Developer:** User interface design, pages, styling, and client-side scripts
- **Aatif Ali** (25SCSE1180971) - **Database Developer:** Relational database schema, JPA entities, repositories, and MySQL persistence
- **Ethan Singh** (25SCSE1180950) - **Presentation & QA Lead:** Project presentation, review/viva demonstration, documentation, and test verification

**Program:** B.Tech CSE (AI & ML), Galgotias University
