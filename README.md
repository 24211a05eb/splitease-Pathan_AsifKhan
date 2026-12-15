# SplitEasy

SplitEasy is an expense-sharing dashboard built with React, Express, and MongoDB.
People and expenses are stored in MongoDB so they remain available after a page
refresh. The group label remains in this browser because the Week 2 API does
not include a group model.

## Requirements

- Node.js 22 or newer
- A MongoDB Atlas cluster and database user

## Set up MongoDB

1. Create a MongoDB Atlas cluster and database user.
2. In Atlas Network Access, allow your current IP address.
3. Copy the application connection string from **Connect → Drivers**.
4. Create `server/.env` from `server/.env.example` and set `MONGO_URI` to the
   Atlas URI. Replace the username, password, and cluster host; URL-encode
   special characters in the password.

Never commit or share `server/.env`. The repository ignores it. The checked-in
`server/.env.example` contains placeholders only.

## Run locally

From the project root, install both sets of dependencies:

```powershell
npm install
npm --prefix server install
```

In one terminal, start the API:

```powershell
npm --prefix server run dev
```

Wait for `MongoDB connected` and `SplitEasy API listening on port 5000`.
In another terminal, start the React app:

```powershell
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. To use another API
base URL, set `VITE_API_URL` in the frontend environment.

## API

All request and response data is JSON. `paidBy` is a person's name, as shown in
the Week 2 brief. New expenses receive the current date unless a valid `date`
is supplied.

| Method | Path | Success | Notes |
| --- | --- | --- | --- |
| GET | `/api/people` | 200 | Lists people |
| POST | `/api/people` | 201 | Body: `{ "name": "Aman" }` |
| DELETE | `/api/people/:id` | 200 | Also deletes expenses paid by that person |
| GET | `/api/expenses` | 200 | Lists expenses newest first |
| POST | `/api/expenses` | 201 | Body: `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }` |
| PUT | `/api/expenses/:id` | 200 | Updates supplied fields |
| DELETE | `/api/expenses/:id` | 200 | Deletes an expense |

Invalid input returns 400 with a JSON error message. A well-formed but unknown
ID returns 404. Person names are unique without regard to letter case.

## Verify the API

Start the API and use Postman or Thunder Client to test the routes in this
order:

1. `GET /api/people` and `GET /api/expenses`.
2. `POST /api/people` with Aman and another person; repeat a name with different
   capitalization and confirm it returns 400.
3. `POST /api/expenses` with an unknown payer, a missing description, and a
   zero amount; each should return 400.
4. Add a valid expense and confirm it appears first in `GET /api/expenses`.
5. Update the expense with `PUT`, then delete it.
6. Add another expense paid by Aman, delete Aman, and verify both Aman and the
   linked expense are gone.
7. Refresh the React app and confirm the remaining API data is still displayed.

## Project checks

```powershell
npm --prefix server test
npm run lint
npm run build
npm audit --prefix server
```

## Project structure

- `src/components/` contains the existing dashboard, people, expense, and
  balance UI.
- `src/api/spliteasyApi.js` sends frontend requests to the Express API.
- `src/utils/expenseCalculations.js` derives totals and member balances.
- `server/src/models/` contains the Mongoose models.
- `server/src/routes/` contains the people and expense API routes.
- `server/src/config/db.js` connects to MongoDB.

For the submission demo, show an API request, add an expense in the app, refresh
the page, and show that the expense remains.
