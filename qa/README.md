# Vikunja QA Automation

This project contains a production-style Playwright + TypeScript automation framework designed to validate core functionality of the Vikunja application (projects, lists, tasks, and user workflows).

The framework focuses on maintainability, scalability, and real-world QA practices, combining both UI and API testing where it adds value.

---

## Tech Stack

- TypeScript  
- Playwright v1.59.1  
- Node.js (v18+)  
- Docker (for running Vikunja locally)

---

### Functional Coverage

- User Registration (UI)
- User Login (UI)
- Project CRUD (UI + API hybrid approach)

### Engineering Coverage

- Page Object Model (POM)
- Reusable fixtures for test setup
- API utilities for setup and validation
- Dynamic test data generation
- CI-friendly reporting (HTML, trace, screenshots, video)

---

## Project Structure

qa/
├─ config/        → Environment configuration  
├─ pages/         → Page Object Models  
├─ api/           → API helpers for Vikunja  
├─ fixtures/      → Custom Playwright fixtures  
├─ utils/         → Utility functions (random data, helpers)  
├─ test-data/     → Static + dynamic test data  
└─ tests/         → Test specifications  

---

## Design Decisions

- Hybrid Testing (UI + API):  
  API is used for setup/cleanup to reduce execution time and improve reliability.

- Fixtures-Based Setup:  
  Common flows like login and test user creation are abstracted using Playwright fixtures.

- Dynamic Test Data:  
  Each test run generates unique data to avoid conflicts and ensure repeatability.

- Separation of Concerns:  
  Pages, API, and tests are clearly separated to keep the codebase maintainable.

---

## How to Run the Application

Make sure Vikunja is running:

```bash
cd application
docker-compose up -d
```

---

## Run Tagged Tests

From the qa folder:

npx playwright test --grep @ui
npx playwright test --grep @api


Tag usage:
- UI-only flows use @ui
- API-backed flows use @api
- Hybrid API + UI validation can match both tags