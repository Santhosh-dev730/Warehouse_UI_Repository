# AI Usage Summary

## Tools Used
- **ChatGPT:** Used to plan the overall project structure, database schema, and workflow breakdown.
- **Claude / AI Coding Assistant:** Used to clarify project doubts, draft and simplify the Django REST Framework API and React + TypeScript + Tailwind CSS components, and write Playwright E2E tests and documentation.

## Verification & Ownership
- Every backend and frontend file was reviewed and simplified into straightforward `for` loops, `if/else` statements, and standard REST API views so the full system can be explained directly.
- Backend API behavior and role permissions were verified with `python manage.py test warehouse` (5/5 passing).
- Frontend TypeScript build (`npm run build`) and Playwright end-to-end tests (`npm test`) were run against the live local API and UI servers (3/3 passing).
