# SplitEasy — Week 3

SplitEasy tracks expenses and equal shares in INR. Each account has private groups. Member names are labels for splitting expenses and do not grant other accounts access.

## Local setup

Use Node.js 22.12+ and a running MongoDB instance. From the repository root in PowerShell, run

```powershell
npm ci
npm --prefix server ci
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

In `server/.env`, set MONGO_URI and replace the placeholder JWT_SECRET with a private random value. Generate one locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Keep this file out of Git.

Run `npm --prefix server run dev` in one terminal and `npm run dev` in another. Open the URL printed by Vite. The client uses http://localhost:5000/api by default. To override it, set VITE_API_URL in the root .env.local and restart Vite.

## Using the app

Register or log in. Create a group with two names, then add up to four more from the group screen. Each expense must have a positive amount and a payer from the group. Removing a member also removes their expenses. Deleting a group removes its embedded expenses.

The browser keeps a token in session storage for the tab. It survives refresh, expires after seven days, and is cleared on logout or a protected request returning 401. Passwords are hashed with bcryptjs.

Week 2 people and expenses have no account owner. The old collections remain untouched and are unavailable through the new API.

## API

All paths below start with `/api`. Send JSON bodies. Except for registration and login, include `Authorization: Bearer <token>`.

| Method | Path | Action |
| --- | --- | --- |
| POST | /auth/register | Send name, email and password for a token and user |
| POST | /auth/login | Send email and password for a token and user |
| GET | /auth/me | Get the current profile |
| GET, POST | /groups | List owned groups or create with name and members (2–6 distinct names) |
| DELETE | /groups/:id | Delete an owned group |
| POST | /groups/:id/members | Add a member by name |
| DELETE | /groups/:id/members/:name | Remove a member and their expenses |
| GET, POST | /groups/:id/expenses | List expenses or add description, amount, paidBy and optional date |
| PUT, DELETE | /groups/:id/expenses/:expenseId | Update fields or delete the expense |

Invalid input returns 400. Invalid credentials or tokens return 401. Missing and other users' groups both return 404.

## Checks

Run `npm run lint`, `npm run build` and `npm --prefix server test`. The integration test creates and drops its own randomly named database on local MongoDB at 127.0.0.1 port 27017. It checks authentication, password hashing, two-account isolation, member rules and expense operations.
