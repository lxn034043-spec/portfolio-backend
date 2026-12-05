# Portfolio backend

Set `MONGODB_URI` and `JWT_SECRET` in the environment or a local `.env`.
Use a private random JWT secret of at least 32 characters. Render sets `PORT`.
Run `npm ci` and `npm start`.

- Register with `POST /api/users`.
- Sign in with `POST /api/users/signin` using an email and password.
- Pass the returned token as `Authorization: Bearer <token>` for protected requests.
- Account updates and deletes apply to the signed-in user’s own account.
- On startup, legacy password fields are migrated to password hashes.

## Restore Assignment 3 portfolio content

When starting with a fresh database, run `npm run import:content` once from the backend folder.
It loads the original Projects, Services, and References content for the public pages.
Run it with the same `MONGODB_URI` that the backend uses. The importer can be rerun
to restore missing original content while preserving custom records and edits.
