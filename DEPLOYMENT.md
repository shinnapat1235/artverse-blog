# Deployment

Recommended setup for this project:

- Frontend: Vercel
- Backend API + MySQL: Railway

The app is split into two Node projects locally:

- `blog-frontend` is a Vite React app.
- `blog-api` is an Express + MySQL API.

## Backend API

Deploy `blog-api` first so the frontend has a production API URL.

Railway settings:

- Service: deploy from the GitHub repository folder that contains `blog-api`.
- Build command: `npm install`
- Start command: `npm start`

Environment variables:

```env
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_ORIGIN=https://your-frontend-domain.vercel.app
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-mysql-user
DB_PASSWORD=your-mysql-password
DB_NAME=your-mysql-database
```

If Railway MySQL is in the same project, the API also supports Railway's default variables:

```env
MYSQLHOST=
MYSQLPORT=
MYSQLUSER=
MYSQLPASSWORD=
MYSQLDATABASE=
```

Create the database tables by running `blog-api/schema.sql` in the MySQL database. The file creates the required tables and a default admin account:

```text
username: admin
password: 123456
```

Change this password after deployment.

Health checks after backend deploy:

- `https://your-api-domain/`
- `https://your-api-domain/api/test-db`

## Frontend

Vercel settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: the folder that contains `blog-frontend` if using a monorepo, otherwise the repository root

Environment variables:

```env
VITE_API_URL=https://your-api-domain
```

After the frontend domain is created, update backend `CLIENT_ORIGIN` to that exact frontend URL and redeploy the backend if needed.

## GitHub repo note

The local folder currently does not have a valid Git remote configured. Push both `blog-frontend` and `blog-api` into `shinnapat1235/artverse-blog` before connecting the repository to hosting.

Official docs:

- Vercel Vite: https://vercel.com/docs/frameworks/frontend/vite
- Vercel environment variables: https://vercel.com/docs/environment-variables
- Railway MySQL: https://docs.railway.com/databases/mysql
- Railway variables: https://docs.railway.com/variables