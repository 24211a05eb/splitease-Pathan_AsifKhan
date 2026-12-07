# SplitEasy

SplitEasy is a frontend-only expense-sharing dashboard for small groups. Add
members, record who paid for each expense, and see the equal share and current
balance for everyone.

## Features

- Create groups with 2–6 members and prevent duplicate names.
- Add and remove members while preserving existing expense records.
- Record, list, and delete expenses in Indian rupees.
- View total expenses, equal share, amount paid, and net balance per member.
- Keep the group and expense data in browser `localStorage`.
- Use the responsive dashboard on desktop, tablet, and mobile.

## Run locally

```powershell
npm install
npm run dev
```

Run the production checks with:

```powershell
npm run lint
npm run build
```

## Project structure

- `src/components/` contains the dashboard, group, expense, and balance UI.
- `src/hooks/useLocalStorage.js` persists the workspace in this browser.
- `src/utils/expenseCalculations.js` derives totals and member balances.
- `src/App.jsx` owns the workspace data and connects the components.

## Data and deployment

SplitEasy has no backend or account system. Workspace data is stored in this
browser under `spliteasy.workspace.v1`; it is not synchronized to other devices.
Use **Start a new group** in the group panel to clear the current workspace.

The app can be deployed to Vercel or Netlify as a Vite static site:

- Build command: `npm run build`
- Output directory: `dist`

No environment variables are required.
