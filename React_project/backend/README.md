# React and MySQL account registration

This backend receives account details from the React form and inserts them into
the `users` table. Passwords are stored as salted scrypt hashes, not plaintext.
The table is created automatically when the server starts.

## Requirements

- Node.js 18 or newer
- MySQL server

Create the database once in MySQL:

```sql
CREATE DATABASE login_app;
```

In PowerShell, set the connection settings and start the backend:

```powershell
$env:MYSQL_HOST = "localhost"
$env:MYSQL_PORT = "3306"
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = "your-mysql-password"
$env:MYSQL_DATABASE = "login_app"
npm install
npm start
```

The API listens on `http://localhost:3000`. To run the React frontend, open a
second terminal and run `npm install` and `npm run dev` from `React_project/Front_end`.
The form submits to `POST /api/users`.

This endpoint creates accounts; it does not authenticate existing users. A real
sign-in flow should verify the submitted password against the stored hash.

## PTM Entry Inquiry (live AS400 data)

The "PTM" menu option on the AS400-style menu screen shows live PTM entries
(`PTMENT`) pulled directly from AS400 over ODBC, refreshed automatically
every 10 seconds via socket.io — no page reload needed.

This requires the **IBM i Access ODBC Driver** (or equivalent) installed on
the machine running this backend, plus a DSN or connection string. Set these
before `npm start`:

```powershell
# Option A: use a pre-configured ODBC DSN
$env:AS400_DSN = "AS400"
$env:AS400_USER = "your-as400-user"
$env:AS400_PASSWORD = "your-as400-password"

# Option B: use a full connection string instead of a DSN
$env:AS400_CONN_STRING = "DRIVER={IBM i Access ODBC Driver};SYSTEM=myhost;UID=user;PWD=pass"

# Library/schema that contains the PTMENT file
$env:AS400_LIBRARY = "AAHDSDATA2"

npm start
```

Endpoints:
- `GET /api/ptm` — all PTM entries (optionally `?empNo=` / `?status=` filters)
- `GET /api/ptm/:empNo` — PTM entries for one employee

Socket.io event: `ptmUpdate` — emitted whenever the polled PTM data changes.
