# Deploying PoetByte

PoetByte is a Next.js application deployed on Vercel. The Next.js project is in the `poetbyte/` directory, so use that directory as Vercel's Root Directory.

## Requirements

- A Vercel account
- A MongoDB Atlas cluster (or another reachable MongoDB instance)
- Node.js 18 or newer for local builds

## Deploy with Vercel

1. Import the repository in the [Vercel dashboard](https://vercel.com/new).
2. Set **Root Directory** to `poetbyte`.
3. Keep the framework preset as **Next.js**.
4. Add these environment variables to the Vercel project:

   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
   NEXTAUTH_SECRET=<long-random-secret>
   NEXTAUTH_URL=https://<your-domain>
   ```

5. Deploy the project.

Vercel will use the scripts in `poetbyte/package.json` and the checked-in `poetbyte/vercel.json` configuration.

## Deploy with the CLI

From the repository root:

```bash
cd poetbyte
npm install
npx vercel login
npx vercel --prod
```

When prompted, link the deployment to the existing Vercel project or create a new one. Add production environment variables with the Vercel dashboard or the CLI before deploying.

## MongoDB network access

Configure MongoDB Atlas Network Access to allow connections from Vercel. For production, use the narrowest secure configuration available for your setup and never commit `.env.local` or database credentials.

## Verify the deployment

- Open the deployed URL and confirm the home page loads.
- Open a poem and test likes and feedback.
- Sign in through the admin route and verify poem management.
- Check Vercel runtime logs if an API route reports a database or authentication error.

## Local production check

```bash
cd poetbyte
npm run build
npm run start
```
