## Software Requirements Specification (SRS)

### Cognitive AI Trainer – Quiz & Content Management Platform

| Sr. No. | Description   | Version | Date       |
|---------|---------------|---------|------------|
| 1       | Initial Draft | 1.0     | 07/11/2025 |

Owner: AI Learning Products Team

---

### 1. Introduction

**1.1 Purpose**  
This SRS defines the functional and non-functional requirements for the Cognitive AI Trainer platform. The system offers role-based access (student/admin) to AI-assisted learning tools, including quiz generation, PPT summarization, dashboards, and authentication. The intended audience comprises product stakeholders, developers, designers, QA engineers, and deployment teams responsible for delivering and operating the platform.

**1.2 Scope**  
Cognitive AI Trainer is a web application where users sign in, generate quizzes from source content, upload and summarize presentations, and track learning progress via dashboards. The platform integrates with an AI backend for content intelligence and stores user activity for future reference. Administrators manage content, monitor usage, and configure system parameters.

Key scope points:
- Role-based login (student/admin) with quick-fill credentials for demos.
- Quiz generation from user-provided text, documents, or links.
- PPT upload for automated summarization and key-point extraction.
- Progress dashboards displaying scores, completion status, and AI insights.
- Persistent storage of user profiles, quiz results, and generated assets.

Scope limitations:
- No native mobile apps; web-only experience.
- AI features depend on external LLM APIs; rate limits may affect throughput.
- Upload limits (e.g., max PPT size 50 MB).
- No payment gateway or subscription management in this release.

---

### 2. Overall Description

**2.1 Product Perspective**  
The platform sits between content ingestion and learning delivery. It connects a React front end with a Node/Express backend, AI microservices, and persistent storage.

High-Level Architecture:
- **Client UI:** React SPA (dark/light themes) with modules for login, quiz creation, summaries, and dashboards.
- **Backend API:** Node.js/Express handling auth, AI orchestration, storage, and reporting.
- **AI Services:** Integrations with LLM APIs (e.g., Gemini, OpenAI) for quiz generation, summarization, scoring.
- **Data Layer:** MongoDB (primary) for user, content, and analytics data; optional Redis cache.
- **Asset Storage:** Local `/uploads` or cloud bucket for PPTs and generated PDFs.

**2.2 Product Functions**
- Secure login with form validation, quick-login presets, and loader states.
- Quiz generator: upload/paste content, configure difficulty/length, preview, and export quiz.
- PPT summarizer: upload slides, extract summaries, highlight key topics, provide downloadable report.
- Dashboard: visualize user performance, quiz history, AI feedback, and admin metrics.
- Admin console: manage users, content templates, system settings, audit logs.
- Notification layer: toast alerts, status banners, and optional email summaries.

**2.3 User Classes and Characteristics**
- **Students:** Primary learners generating quizzes, reviewing summaries, tracking progress.
- **Admins:** Configure AI parameters, manage content pools, monitor usage, reset credentials.
- **Instructors/Reviewers (future):** Review generated assessments and annotate feedback.
- **System Operators:** DevOps/IT staff maintaining infrastructure, env vars, and security.

**2.4 Operating Environment**
- Web browsers: latest Chrome, Firefox, Edge, Safari.
- Backend: Node.js 18+, Express, running on Linux/Windows server or containerized environment.
- Database: MongoDB Atlas or managed cluster.
- Optional services: Redis cache, cloud storage (AWS S3/Azure Blob).
- Stable internet required for AI API calls.

**2.5 Design and Implementation Constraints**
- Dependence on LLM API keys; throughput limited by provider rate caps.
- PPT uploads capped at 50 MB; quiz content text capped at 10 000 characters per request.
- JWT-based auth; tokens expire after configured TTL.
- Compliance with data privacy (e.g., no storing PII without consent).
- Deployment pipeline uses npm/yarn scripts; CI/CD must handle `.env` secrets securely.
- Accessibility: WCAG AA targets for core flows.

**2.6 Assumptions and Dependencies**
- Users have internet access and modern browsers.
- Admins provision AI API keys and update `.env`.
- MongoDB cluster reachable from backend.
- PPT files are standard Office Open XML or PDF.
- Email integration (if enabled) via configured SMTP provider.

---

### 3. Specific Requirements

#### 3.1 Authentication & Access Control
**3.1.1 Description & Priority**  
Provide secure login, role-based routing, and session management. (High Priority)

**3.1.2 Functional Requirements**
- System shall present username/password fields with validation and error states.
- System shall provide quick-login buttons pre-filling demo credentials.
- System shall authenticate via backend and issue JWT/refresh tokens.
- System shall route users to dashboards based on role.
- Admin users shall access admin console; students redirected to quiz area.
- System shall display descriptive errors for invalid credentials or locked accounts.

**3.1.3 Non-Functional Requirements**
- Login page must load under 2 s on broadband.
- UI must mirror provided light-blue design specs.
- Passwords transmitted over HTTPS only.

**3.1.4 Use Case**
A recruiter demos the platform by clicking “Login as Admin,” the credentials auto-fill, and after successful login the admin dashboard appears.

#### 3.2 Quiz Generation Module
**3.2.1 Description & Priority**  
Generate quizzes from user input via AI. (High Priority)

**3.2.2 Functional Requirements**
- System shall accept text, PDF, or DOCX input (max 10 k chars / 20 MB file).
- System shall allow configuration of question count (5–30) and difficulty.
- System shall call AI service to create MCQ/short-answer sets.
- System shall present preview with edit/delete per question.
- System shall enable export to PDF/CSV and save to user history.
- System shall record quiz metadata and results per user.

**3.2.3 Non-Functional Requirements**
- AI response time should average <12 s; show progress indicators.
- Service must gracefully handle API timeouts with retry/backoff.
- Generated quizzes must meet quality checks (no empty options).

**3.2.4 Use Case**
A student pastes lecture notes, selects 10 medium questions, reviews AI output, tweaks two questions, saves the quiz, and downloads a PDF.

#### 3.3 PPT Upload & Summarization
**3.3.1 Description & Priority**  
Transform PPT slides into concise summaries and key insights. (Medium-High Priority)

**3.3.2 Functional Requirements**
- System shall support PPTX/PDF uploads up to 50 MB.
- System shall extract slide text and send to AI summarizer.
- System shall produce bullet summaries, keywords, and suggested quiz prompts.
- System shall allow downloading summaries as PDF or copying to clipboard.
- System shall store summaries linked to original upload for future reference.

**3.3.3 Non-Functional Requirements**
- Summaries generated under 15 s for 30-slide deck.
- Upload progress bar and error messaging for unsupported files.
- Stored files encrypted at rest (if cloud storage supports it).

**3.3.4 Use Case**
An admin uploads a 25-slide onboarding deck, receives a concise summary and recommended quiz topics, and shares the PDF with trainers.

#### 3.4 Dashboard & Reporting
**3.4.1 Description & Priority**  
Provide insights into learning activity and AI outputs. (High Priority)

**3.4.2 Functional Requirements**
- System shall display recent quizzes, completion rates, and score trends.
- System shall show AI feedback highlights per quiz.
- Admin dashboard shall include usage metrics, top content sources, and error logs.
- System shall allow filtering by date range, course, and user segments.
- System shall provide exportable CSV/PDF summaries.

**3.4.3 Non-Functional Requirements**
- Charts must be responsive and accessible (keyboard navigation, ARIA labels).
- Report generation should complete under 8 s.

**3.4.4 Use Case**
An admin filters last month’s activity, exports a report showing top-performing students and most-used content types.

#### 3.5 Data Persistence & Management
**3.5.1 Description & Priority**  
Persist users, content, and analytics reliably. (High Priority)

**3.5.2 Functional Requirements**
- System shall store users, roles, quizzes, summaries, files, and analytics in MongoDB.
- System shall maintain audit trails for admin actions (create/update/delete).
- System shall expose backup/export scripts for data recovery.
- System shall manage file references (uploads, generated PDFs) with metadata (size, checksum, URL).
- System shall support soft delete for user-generated content.

**3.5.3 Non-Functional Requirements**
- Database connections must use TLS.
- Daily automated backups (configurable).
- Handle graceful degradation if DB not reachable (display maintenance notice).

**3.5.4 Use Case**
A developer runs `npm run db:migrate` (or equivalent) to apply schema indexes before deployment; backups run nightly to cloud storage.

---

### 4. Other Requirements
- **Configuration:** `.env` file stores API keys, DB URI, JWT secret, AI provider configs; environment-specific overrides supported.
- **Security:** Implement rate limiting on auth routes, enforce strong password rules, hash using bcrypt. `.env` excluded from VCS.
- **Compliance:** Provide cookie consent & privacy notice if analytics enabled.
- **Logging & Monitoring:** Centralized logging (e.g., Winston) with log levels; health-check endpoint for uptime monitoring.
- **Internationalization:** UI copy ready for English; framework prepared for future locales.
- **Support & Maintenance:** Provide admin guide, FAQ page, and in-app feedback form.

---

### 5. Definitions, Acronyms, and Abbreviations

| Term/Acronym | Definition |
|--------------|------------|
| SRS | Software Requirements Specification |
| AI | Artificial Intelligence |
| LLM | Large Language Model powering quiz/summarization |
| JWT | JSON Web Token used for authentication |
| PPT | PowerPoint Presentation |
| SPA | Single Page Application (React) |
| UI | User Interface |
| CSV | Comma-Separated Values export format |
| `.env` | Environment configuration file |
| API | Application Programming Interface |

---

### 6. References
- React Documentation (react.dev)
- Node.js & Express Documentation (nodejs.org, expressjs.com)
- MongoDB Documentation (mongodb.com/docs)
- Gemini / OpenAI API Guides (ai.google.dev, platform.openai.com)
- WCAG 2.1 Accessibility Guidelines (w3.org/TR/WCAG21)



