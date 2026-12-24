# SplitEasy — Week 4

[Open SplitEasy](https://spliteasy-24211a05eb.vercel.app) · [Check API health](https://spliteasy-api-24211a05eb.onrender.com/api/health)

The free backend may take about a minute to wake up. The health endpoint returns `{"status":"ok"}` when ready.

SplitEasy tracks expenses and equal shares in INR. Each account has private groups. Member names are labels for splitting expenses and do not grant other accounts access.

## Settle Up

Open a group to see suggested transfers. For a ₹1,200 trip where Aman paid ₹900 and Riya paid ₹300, each of the three members owes ₹400. Karan pays Aman ₹400 and Riya pays Aman ₹100.

The server works in integer paise, assigning any extra paise in member order. It matches the largest debt with the largest credit until all balances reach zero. Each transfer clears at least one balance, so a group of n people needs at most n − 1 transfers. Payments are suggestions and do not move money.

![Group dashboard with suggested payments](docs/group-1280.png)

[View the mobile dashboard](docs/group-390.png)

## Local setup

Use Node.js 22.12+ and a running MongoDB instance. From the repository root in PowerShell, run

```powershell
npm ci
npm --prefix server ci
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

In `server/.env`, set MONGO_URI and replace the placeholder JWT_SECRET with a private random value. Generate one locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Keep this file out of Git.

Run `npm --prefix server run dev` in one terminal and `npm run dev` in another. Open http://localhost:5173. Set CLIENT_URL in server/.env to that exact frontend origin if using another host or port. The client uses http://localhost:5000/api by default. To override it, set VITE_API_URL in the root .env.local and restart Vite.

## Using the app

Register or log in. Create a group with two names, then add up to four more from the group screen. Each expense must have a positive amount and a payer from the group. Removing a member also removes their expenses. Deleting a group removes its embedded expenses.

The browser keeps a token in session storage for the tab. It survives refresh, expires after seven days, and is cleared on logout or a protected request returning 401. Passwords are hashed with bcryptjs.

Week 2 people and expenses have no account owner. The old collections remain untouched and are unavailable through the new API.

## API

All paths below start with `/api`. Send JSON bodies. Except for health, registration and login, include `Authorization: Bearer <token>`.

| Method | Path | Action |
| --- | --- | --- |
| GET | /health | Public API status |
| GET | /groups/:id/settlements | Total, rounded sharePerPerson, signed balances and payments |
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

## Deployment

1. Connect this repository to Render using render.yaml. The free Node service runs from server with npm ci and npm start. Set MONGO_URI privately for Atlas and CLIENT_URL to the Vercel production origin. The blueprint generates JWT_SECRET. Allow the service to connect in Atlas network settings.
2. Import the repository on Vercel as a Vite project using the repository root. Use npm run build and output dist. Set VITE_API_URL to the Render service URL ending in /api and redeploy whenever it changes. Only public settings belong in VITE_ variables.
3. Check that CLIENT_URL matches the final HTTPS origin. Visit /api/health on Render and try the sample group above. A free Render instance can sleep when idle, so the first request may take about a minute.

## Checks

Run `npm run lint`, `npm run build` and `npm --prefix server test`. The integration test creates and drops its own randomly named database on local MongoDB at 127.0.0.1 port 27017. It checks authentication, password hashing, two-account isolation, member rules and expense operations.
