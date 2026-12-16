# Decisions

Why this project is built the way it is, in the owner's own words.


## Money type

Chosen: Amount is Decimal(18, 2) in the db, Prisma.Decimal in code and Float in Apollo.

If we had stayed with Float everywhere, we would have rounding errors after math operations. For example, 5723.679999999999 instead of 5723.68.


## Primary keys and seed data

Chosen: `SERIAL` ids.

The seed has an id value for each row. After inserting these rows, the db doesn't know the actual last id, and we would get a duplicate key error when adding a new transaction. We need to call setval after the seed. Because the API only covers the wallet, we added setval only for the transactions table.


## Balance and available

Chosen: Balance is the sum of COMPLETED transactions. Available is balance minus held, where held is the sum of HELD transactions minus their COMPLETED child transactions.

Account 101:

| Hold id | Amount | Child transaction | Remaining |
|---|---|---|---|
| 4 | 45.67 | `COMPLETED` 45.67 | 0 |
| 22 | 300.00 | - | 300.00 |
| 23 | 80.00 | `COMPLETED` 64.50 | 15.50 |
| 25 | 25.00 | `FAILED` 25.00 | 0, canceled |

Available: 5723.68 - 315.50 = 5408.18.

- A FAILED child transaction releases the whole HELD amount.
- If a COMPLETED child transaction captured less than the HELD amount, the rest stays held!
- Based on the seed, we assume that a hold can't be captured for more than its amount.
- We count HELD transactions only for the outgoing account.


## Monthly stats

Chosen: Calculated by one SQL query over COMPLETED transactions, grouped by UTC month and currency.

- Months are in UTC, and only COMPLETED transactions count.
- Transfers between the user's own accounts are not counted.
- A refund is income in the month it arrived.
- Each currency is a separate row with a currency field.
- The data covers both 2025 and 2026, so we return the month together with the year.
- Chargebacks: each transaction counts in its own month, like a refund.


## Mutations and concurrency

Chosen: Row locks inside a database transaction.

There is a `balances` table with `balance` and `held` (the bad skills gave a hint). Then a lock: `UPDATE` for withdrawals, or `SELECT ... FOR UPDATE` for transfers between accounts. If the row is locked, the query waits for the lock to be released and then checks the available funds. There is also a CHECK in the database: `held >= 0 AND balance >= held`.

P.S. What the bad skill suggests will not work: two app instances do not share a variable with the balance.


## Nested data in GraphQL

Chosen: A resolver per nested field, DataLoader for transactions.

- Each nested field has its own resolver, so what the client did not ask for is not loaded.
- The README query without transactions makes 3 database queries: the user, the accounts with balances, and the monthly stats.
- DataLoader is used to load transactions cleanly, without the N+1 problem.


## Database initialization

Chosen: A separate Docker image for migrations.

In docker-compose, the app waits for the migrations to finish before it starts. Prisma stores the migration state in a separate table.
Since the app only waits for the migrations, starting one more replica does not start the migrations again.


## Dockerfile

Chosen: `dist`, production dependencies, `package.json`, and `curl` for the `/health` check.

- Left out: source code, TypeScript, Prisma CLI and test tools.
- Why: the image is smaller and without unnecessary packages.
- It runs as the `node` user, not as root.
- 314 MB, starts in 0.6 s.


## Template conventions

Chosen: Don't use the bad skills :D


## What I delegated

Chosen: Claude Opus for writing the code.

Long story short, I saw perfectly well that using AI was not allowed. But the world is already rolling into the abyss, and since the beginning of 2026 I have been rolling along with it.
I made the design decisions, reviewed the code and had it reworked where I did not like it.
And even so, this version is still far from the production ready I would like. I could talk for a long time about the need for authorization, query pagination and so on, but the task did not ask for that.
I am ready to answer for every line of code.
