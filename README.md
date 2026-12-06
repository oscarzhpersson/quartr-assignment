# SEC Explorer

Browse SEC EDGAR filings and compare filing activity across companies.
Built with React, Express, TypeScript, Tailwind CSS, and Turborepo.

## Run locally

Requires **Node.js 24.20+** and **pnpm 11.24.0**. From the repository root:

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
```

Set `SEC_USER_AGENT` in `apps/api/.env` to your application name and contact
email, then start both applications:

```sh
pnpm dev
```

Restart the API after changing the environment configuration.

- **Web:** [http://localhost:5173](http://localhost:5173)
- **API:** [http://localhost:3000](http://localhost:3000)

Vite prints the actual frontend URL if port 5173 is already in use.

Search a ticker such as `AAPL` in **Company filings**, or enter comma-separated
tickers such as `AAPL, SPOT, JPM` in **Filings summary**. Press **Enter** to search.

## Checks

| Command                       | Purpose                      |
| ----------------------------- | ---------------------------- |
| `pnpm test`                   | Run the API regression suite |
| `pnpm build`                  | Build both applications      |
| `pnpm lint`                   | Lint the project             |
| `pnpm --filter api typecheck` | Check API and test types     |

Tests use synthetic SEC fixtures and a fixed clock, with no live SEC requests.
The test command loads the example configuration automatically.
