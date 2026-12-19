# Legacy SQLite migrations (archived)

These migrations were created when the local Prisma schema used SQLite. They
are not valid for the production PostgreSQL database and are no longer read by
Prisma. Production migrations now start from
`server/prisma/migrations/20261219000000_postgres_baseline`.

Existing databases that were created with `prisma db push` are baselined by
`server/scripts/db-deploy.mjs` before `prisma migrate deploy` runs.
