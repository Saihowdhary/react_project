// AS400 (IBM i / DB2) connection pool using ODBC.
//
// Requires the "IBM i Access Client Solutions" ODBC driver (or an
// equivalent IBM i ODBC driver) to be installed on the machine running
// this backend, and a DSN configured for it (or use a full connection
// string via AS400_CONN_STRING).
//
// Required environment variables (set in PowerShell before `npm start`):
//   $env:AS400_DSN        = "AS400"          # ODBC DSN name, OR
//   $env:AS400_CONN_STRING = "DRIVER={IBM i Access ODBC Driver};SYSTEM=myhost;UID=user;PWD=pass"
//   $env:AS400_USER       = "myuser"
//   $env:AS400_PASSWORD   = "mypassword"
//   $env:AS400_LIBRARY    = "AAHDSDATA2"      # library/schema that holds PTMENT

import odbc from 'odbc';

let pool = null;

function buildConnectionString() {
  if (process.env.AS400_CONN_STRING) {
    return process.env.AS400_CONN_STRING;
  }

  const dsn = process.env.AS400_DSN;
  if (!dsn) {
    throw new Error(
      'AS400 connection is not configured. Set AS400_CONN_STRING or AS400_DSN ' +
        '(plus AS400_USER / AS400_PASSWORD) as environment variables.'
    );
  }

  const parts = [`DSN=${dsn}`];
  if (process.env.AS400_USER) parts.push(`UID=${process.env.AS400_USER}`);
  if (process.env.AS400_PASSWORD) parts.push(`PWD=${process.env.AS400_PASSWORD}`);
  return parts.join(';');
}

export async function getAs400Pool() {
  if (pool) {
    return pool;
  }

  pool = await odbc.pool({
    connectionString: buildConnectionString(),
    initialSize: 2,
    incrementSize: 1,
    maxSize: 10,
    connectionTimeout: 15,
  });

  return pool;
}

export async function queryAs400(sql, params = []) {
  const as400Pool = await getAs400Pool();
  const connection = await as400Pool.connect();
  try {
    return params.length ? await connection.query(sql, params) : await connection.query(sql);
  } finally {
    await connection.close();
  }
}

export function getPtmLibrary() {
  return process.env.AS400_LIBRARY || 'AAHDSDATA2';
}
