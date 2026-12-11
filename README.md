# Janaseva – Backend API

Janaseva Backend is a REST API built to support the Income Certificate Workflow Management System.

It manages officer authentication, application records, workflow transitions, officer decisions, application history, and AI-assisted guidance.

## Project Overview

The backend provides the services required by the Janaseva frontend.

Its main responsibilities include:

- Officer authentication and authorization.
- Income Certificate application management.
- Workflow stage management.
- Application approval, rejection, and return actions.
- Application history and audit records.
- AI-assisted guidance using Google's Gemini AI.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Google Gemini AI | Stage-specific AI assistance |

## Application Workflow

Every application follows a structured workflow.

```text
SUBMITTED
    |
    v
DOCUMENT_REVIEW
    |
    v
FIELD_VERIFICATION
    |
    v
RECOMMENDATION
    |
    v
FINAL_DECISION
    |
    +----> APPROVED
    |
    +----> REJECTED
    |
    +----> RETURNED
```

### Workflow stages

**1. Document Review**

The officer reviews the application information and supporting documents.

**2. Field Verification**

The officer reviews field verification information and checks relevant details.

**3. Recommendation**

The officer evaluates the available information and records a recommendation.

**4. Final Decision**

The authorized officer makes the final decision.

Available actions:

- APPROVED
- REJECTED
- RETURNED

Decision remarks are recorded as part of the application history.

## AI Assistance

The backend integrates Google's Gemini AI to provide contextual assistance at different workflow stages.

AI assistance supports officers by:

- Summarizing available application information.
- Highlighting details that may require attention.
- Providing stage-specific verification considerations.
- Helping organize observations and recommendations.
- Supporting the officer's final review.

AI responses are advisory only. The system does not automatically approve or reject applications.

The authorized officer always retains responsibility for the final decision.

AI assistance requests and related history are recorded in the database.

## API Overview

The API uses REST conventions and JSON request/response bodies.

### Health Check

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend availability |

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Officer login |
| GET | `/api/auth/me` | Retrieve authenticated officer information |

### Applications

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications` | Retrieve applications |
| POST | `/api/applications` | Create a new application |
| GET | `/api/applications/:id` | Retrieve application details |

### Workflow

| Method | Endpoint | Purpose |
|---|---|---|
| PATCH | `/api/workflow/:applicationId/advance` | Advance an application to the next stage |
| PATCH | `/api/workflow/:applicationId/decision` | Record an officer decision |
| GET | `/api/workflow/:applicationId/history` | Retrieve application history |

### AI Assistance

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/ai-assistance` | Generate stage-specific AI assistance |

All protected endpoints require a valid authentication token.

The exact request body and response structure are defined by the corresponding route controllers.

## Database Design

The application uses PostgreSQL with Prisma ORM.

Main database models:

| Model | Responsibility |
|---|---|
| Officer | Stores officer account information and roles |
| Application | Stores applicant information, application status, and workflow stage |
| ApplicationHistory | Records application workflow actions and remarks |
| AiAssistance | Stores AI assistance records |

The database maintains the relationship between applications, officers, workflow history, and AI assistance records.

## Security and Authorization

The backend implements:

- JWT-based authentication.
- Protected API routes using authentication middleware.
- Password hashing using bcryptjs.
- Role-based restrictions for authorized final decisions.
- Required remarks for decision actions.
- Application history records for traceability.

Environment variables are used to configure sensitive information. Credentials and API keys should never be committed to the repository.

## Measuring Expected Impact

The backend supports the collection of information that can be used to evaluate the workflow.

Proposed measurements include:

| Metric | Data source | Purpose |
|---|---|---|
| Average processing time | Application creation and update timestamps | Evaluate processing efficiency |
| Pending applications | Application status | Understand pending workload |
| Stage-wise processing time | Workflow history timestamps | Identify processing bottlenecks |
| Return and rejection frequency | Decision history | Identify common application issues |
| Workflow action completeness | Application history | Evaluate traceability |
| AI assistance usage | AI assistance records | Understand adoption of AI support |

These measurements should be evaluated using real operational data during a pilot. The current assessment implementation demonstrates the workflow and supporting records; it does not claim measured improvements in government processing outcomes.

## Local Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git
- Google Gemini API key for AI assistance

### 1. Clone the repository

```bash
git clone https://github.com/sumansreedharan/janaseva-client
cd janaseva-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME?schema=public"

JWT_SECRET="YOUR_SECRET_KEY"

GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

NODE_ENV="development"
```

Replace the example database values with your local PostgreSQL configuration.

**Never commit your `.env` file or share its contents publicly.**

### 4. Configure the Prisma database

Ensure your PostgreSQL database is running and the database specified in `DATABASE_URL` exists.

Generate the Prisma client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

For a new local development database where you are creating migrations, use:

```bash
npx prisma migrate dev
```

### 5. Start the development server

```bash
npm run dev
```

The API runs at:

http://localhost:5000

### 6. Verify the backend

Open:

http://localhost:5000/api/health

Expected response:

```json
{
  "success": true,
  "message": "Janaseva API is running"
}
```

### 7. Production build

```bash
npm run build
```

## Frontend Integration

The backend is consumed by the Janaseva frontend.

**Frontend Repository:** https://github.com/sumansreedharan/janaseva-client

The frontend communicates with the backend using the configured API base URL.

## Deployment

- Backend hosting: Render
- Database hosting: Neon PostgreSQL
- AI integration: Google Gemini

Production environment variables are configured through the hosting platform rather than committed to the repository.

## Important Note

Janaseva is a technical assessment project demonstrating a government workflow management system.

The backend provides structured workflow processing, AI-assisted guidance, and application history while keeping final administrative decisions under authorized human control.