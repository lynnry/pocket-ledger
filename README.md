# PocketLedger

> *"A little more mindful, every day."*

PocketLedger is a minimalist personal finance tracker built with Next.js to help students manage monthly allowances, track daily expenses, and build healthier financial habits.

Designed with a **Soft Sage Finance** aesthetic, PocketLedger is tailored for university students living independently (anak kos) who want a calm, distraction-free way to stay on top of their daily spending, monthly budgets, and savings—with zero backend or account setup required.

---

## Features

- **Dynamic Financial Dashboard**
  - Monthly overview cards: Monthly Income (or configured allowance), Monthly Expenses, Remaining Balance, Total Savings, and Budget Usage.
  - Interactive daily **Expense Trend** area chart and **Category Breakdown** donut chart.
  - Recent transactions feed and top category budget progress bars.
  - Quick **Add Transaction** action directly from the dashboard.
- **Complete Transaction Management**
  - Create, edit, and delete income and expense transactions with Zod-validated forms.
  - Search by title, category, or note.
  - Filter by transaction type, category, and date range, plus newest/oldest sorting.
  - Default Indonesian Rupiah (`IDR`) formatting via `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" })`, with support for `USD`, `SGD`, and `MYR`.
  - Built-in student-friendly default categories plus custom category management.
- **Monthly Budget & Analytics**
  - Switch between months to configure total monthly budgets and individual category limits.
  - Automatic real-time progress tracking with **80% warning** and **exceeded (>100%)** alerts.
  - **Weekly Spending Overview** and **Budget vs Actual** comparison charts.
- **Backup, Export & Privacy**
  - 100% client-side persistence using `localStorage` with resilient validation.
  - Export transactions to **CSV** for spreadsheets.
  - Export and import full **JSON** backups with Zod schema validation and confirmation dialogs before replacing data.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling:** [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Charts:** [Recharts](https://recharts.org/)
- **Forms & Validation:** [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)
- **Persistence:** Browser `localStorage`

---

## Screenshots

> Add screenshots of your local or deployed instance here:
> - `docs/screenshots/dashboard.png` — Dashboard overview & charts
> - `docs/screenshots/transactions.png` — Transaction list & filters
> - `docs/screenshots/budgets.png` — Monthly budgets & analytics
> - `docs/screenshots/settings.png` — Preferences & JSON/CSV backup

---

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/pocket-ledger.git
   cd pocket-ledger
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Development Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server after building |
| `npm run lint` | Run ESLint checks across the codebase |

---

## Project Structure

```text
src/
├── app/
│   ├── budgets/page.tsx        # Monthly budget & analytics route
│   ├── settings/page.tsx       # Preferences, categories & backup route
│   ├── transactions/page.tsx   # Transaction CRUD & filtering route
│   ├── globals.css             # Soft Sage Finance theme tokens
│   ├── layout.tsx              # Root layout, Inter font & AppShell
│   └── page.tsx                # Dashboard route
├── components/
│   ├── budgets/                # Budget management & analytics charts
│   ├── dashboard/              # Dashboard view, trend & donut charts
│   ├── layout/                 # Responsive sidebar & mobile bottom nav
│   ├── settings/               # Settings, category & import/export UI
│   ├── transactions/           # Transaction table, cards & form modal
│   └── ui/                     # Reusable shadcn/ui components
├── hooks/
│   ├── use-budgets.ts          # Budget state & localStorage sync
│   ├── use-settings.ts         # Settings & custom categories hook
│   └── use-transactions.ts     # Transaction CRUD hook
├── lib/
│   ├── calculations.ts         # Dynamic financial & chart calculations
│   ├── storage.ts              # localStorage, CSV/JSON export & restore
│   ├── utils.ts                # Currency/date formatters & helpers
│   └── validation.ts           # Zod schemas for forms & backups
└── types/
    ├── budget.ts
    ├── settings.ts
    └── transaction.ts
```

---

## Deployment

PocketLedger is a standard Next.js App Router application with no external database or environment variables required.

To deploy on **Vercel**:

1. Push your repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Keep the default Next.js build settings (`npm run build`) and click **Deploy**.

---

## Data Storage & Privacy

PocketLedger stores all transactions, budgets, custom categories, and settings locally in your browser's `localStorage`:

- **No backend or tracking:** Your financial data never leaves your device.
- **Hydration-safe:** Persisted data is loaded only after client mount.
- **Portable:** Use **Settings → Export CSV** or **Export JSON** anytime to back up your records or move them to another browser.
