# Deploying

The tasks app is a **static export** - no Node process, no server. It runs entirely
in the browser against Firebase, so any host can serve it.

## Vercel

1. Go to <https://vercel.com/new> and import
   `abdalrhmanreda25/market-neurons-tasks`.
2. Framework preset is detected as **Next.js**. Leave the build settings alone -
   `pnpm build` and the `out/` export are picked up automatically.
3. Deploy.

**No environment variables are required.** The Firebase web config lives in the
committed `.env.production`, so the build works out of the box. Those values are
public by design - they are compiled into the JS bundle and visible to anyone who
opens the site. Security comes from Firestore rules and the Authorized Domains
list, not from hiding them. To point a deployment at a different Firebase project,
set the same `NEXT_PUBLIC_FIREBASE_*` names in the Vercel dashboard; they override
the file.

### After the first deploy

Add the production domain to Firebase Console ->
**Authentication -> Settings -> Authorized domains**, e.g.
`market-neurons-tasks.vercel.app`, plus any custom domain you attach.

Sign-in is rejected from any domain not on that list.

> **Preview deployments:** every branch/PR preview gets its own
> `...-<hash>.vercel.app` URL, and none of them will be authorized, so Google
> sign-in fails there. Either add a specific preview domain when you need one, or
> test sign-in on the production URL and on `localhost`.

The app is `output: 'export'`, which Vercel serves as static files. If you ever
need real server rendering or API routes, drop that line from `next.config.mjs`
and Vercel will build it as a full Next.js app instead.

## GitHub Actions

`Verify build` (`ci.yml`) runs on every push and PR: it builds, fails if any page is
missing from the export, and uploads the whole site as a downloadable **site**
artifact. It does not deploy; Vercel does, and a merge to `main` goes to production.

## Troubleshooting

**Site loads but sign-in fails** - the domain is missing from Firebase Authorized
domains (see "After the first deploy").
