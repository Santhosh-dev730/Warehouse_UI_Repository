# AI Usage Summary

## Tools Used
- An AI coding assistant was used to help plan the project structure, draft the Django REST Framework API and React + TypeScript + Tailwind CSS components, and write initial Playwright tests and documentation.

## Verification & Ownership
- Every backend and frontend file was reviewed and simplified into straightforward `for` loops, `if/else` statements, and standard REST API views so the full system can be explained directly.
- Backend API behavior and role permissions were verified with `python manage.py test warehouse` (5/5 passing).
- Frontend TypeScript build (`npm run build`) and Playwright end-to-end tests (`npm test`) were run against the live local API and UI servers (3/3 passing).
