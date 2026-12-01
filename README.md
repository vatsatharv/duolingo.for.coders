# 💻 Duolingo for Coders

**Learn to code. Practice problems. Track your progress. Level up.**

Duolingo for Coders is a gamified coding education platform designed to make learning programming more interactive, structured, and engaging. Inspired by Duolingo's bite-sized learning approach, the platform organizes coding education into courses, chapters, lessons, and interactive problems.

Users can learn programming concepts, solve coding challenges in an online execution environment, track their learning progress, and earn XP as they complete lessons.

## ✨ Features

- **Structured Learning:** Learn through an organized hierarchy of Courses → Chapters → Lessons → Problems.
- **Interactive Coding Challenges:** Solve programming problems directly within the platform.
- **Code Execution:** Execute and evaluate code using the Judge0 API.
- **Progress Tracking:** Track completed lessons and monitor progress across courses.
- **Gamification & XP:** Earn experience points (XP) by completing lessons and making learning more engaging.
- **Authentication:** Secure user authentication and session management using Supabase Auth.
- **User Profiles:** Maintain individual user profiles and learning progress.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Backend | NestJS, TypeScript, REST APIs |
| Database | PostgreSQL (Supabase) |
| ORM | Prisma |
| Authentication | Supabase Auth, JWT |
| Code Execution | Judge0 API |
| Caching / Infrastructure | Redis |
| Object Storage | Cloudflare R2 |
| Containerization | Docker |

## 🏗️ System Architecture

The application follows a frontend-backend architecture, with the NestJS backend handling business logic, authentication, database operations, and communication with external services.

```mermaid
flowchart TD
    A[React + TypeScript Frontend] --> B[NestJS REST API]
    B --> C[Authentication - Supabase JWT]
    B --> D[Prisma ORM]
    D --> E[(PostgreSQL - Supabase)]
    B --> F[Judge0 API]
    B --> G[Redis]
    B --> H[Cloudflare R2]
```

## 📚 Core Application Modules

**1. Authentication & User Management**
- Supabase-based authentication.
- JWT verification on protected backend routes.
- User synchronization with the application database.
- User profile retrieval through authenticated APIs.

**2. Course & Learning Management**
- Hierarchical course structure consisting of courses, chapters, lessons, and problems.
- APIs for retrieving publicly available course content.
- Individual learning progress tracking.

**3. Coding & Submission**
- Integration with Judge0 for executing submitted code.
- Code submission and execution-result handling.
- Support for interactive programming exercises.

**4. Progress & Gamification**
- Lesson completion tracking.
- XP calculation and updates.
- Persistent user learning progress.

## 🔄 Learning Workflow

1. Sign in to your account.
2. Explore available programming courses.
3. Select a course and navigate through its chapters.
4. Complete lessons and attempt coding problems.
5. Submit code for execution and evaluation.
6. Mark lessons as completed and earn XP.
7. Track your learning progress.

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL / Supabase account
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/vatsatharv/duolingo.for.coders
```

**2. Install dependencies**

Install dependencies separately in the frontend and backend directories:

```bash
npm install
```

**3. Configure environment variables**

Create the required `.env` files using the environment variable references in the respective application directories.

Configure credentials for:
- Supabase
- PostgreSQL database
- JWT authentication
- Judge0 API
- Redis
- Cloudflare R2

**4. Set up the database**

Run the Prisma migrations from the backend directory:

```bash
npx prisma migrate dev
```

**5. Start the backend**

```bash
npm run start:dev
```

**6. Start the frontend**

```bash
npm run dev
```

The application should now be available at the local development URL configured by the frontend.

*Note: Run these commands from the appropriate frontend or backend directory. Refer to the respective package.json files for project-specific scripts.*

## 🎯 Project Goals

- Make programming education accessible through structured, bite-sized lessons.
- Encourage consistent coding practice through gamification.
- Provide an integrated environment for learning and executing code.
- Build a scalable backend for managing users, learning content, submissions, and progress.

## 🔮 Future Enhancements

- Leaderboards and competitive learning challenges.
- Personalized learning recommendations.
- More programming languages and problem categories.
- Detailed learning and coding performance analytics.
- Daily learning streaks and achievement badges.

## 👨‍💻 Contributors

Developed as a college major project with a focus on full-stack development, backend engineering, database design, and interactive learning experiences.

---

**Learn something new. Solve something challenging. Get better every day.** 🚀
