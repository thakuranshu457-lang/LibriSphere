# Library Management System

A lightweight, browser-based library management web app built with plain HTML/CSS/JavaScript.

## Features

- User authentication (admin + members)
- Book catalog with add/edit/delete (admin)
- Borrow/return workflow with status tracking
- Dashboard with booked stats, overdue alerts, and reports
- Local persistence via `localStorage` (data remains after refresh)

## Local setup

1. Open `index.html` in your browser.
2. Or run a simple local server (recommended):
   - Python: `python -m http.server 8000`
   - Node: `npx http-server .`
3. Visit `http://localhost:8000`.

## Persistence

Stored in `localStorage` under key `librisphere_db_v1` in your browser.

## File structure

- `index.html` - UI shell and screens
- `style.css` - visual styling
- `app.js` - app logic, state, and persistence

## Optional GitHub push

- `git init`
- `git add .`
- `git commit -m "Initial commit"`
- `git remote add origin https://github.com/<username>/<repo>.git`
- `git push -u origin main`
