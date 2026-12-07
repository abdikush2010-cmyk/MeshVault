# Cloudflare Workers deployment

The storefront needs server-side rendering and persistent storage, so GitHub Pages is not a suitable host. This project uses the OpenNext adapter, D1 for relational data, and R2 for uploaded images and videos.

## One-time setup

Run these commands from the project directory in PowerShell:

1. Authenticate Wrangler:

   ```powershell
   npx wrangler login
   ```

2. Create the D1 database and an R2 bucket:

   ```powershell
   npx wrangler d1 create meshvault
   npx wrangler r2 bucket create meshvault-media
   ```

3. Copy the `database_id` returned by the first command into `wrangler.jsonc`, replacing the all-zero placeholder.

4. Apply the database schema:

   ```powershell
   npx wrangler d1 migrations apply meshvault --remote
   ```

5. Create or reset the remote administrator:

   ```powershell
   npm run admin:setup -- admin@meshvault.local
   ```

   This generates a shorter, random password and saves it to a new `.meshvault/cloud-admin-access-*.txt` file. Keep that file private; it is excluded from Git. The command updates the first existing administrator, or creates one if the database has no administrator.

6. Build and deploy:

   ```powershell
   npm run deploy
   ```

Wrangler prints the deployed `workers.dev` address. A custom domain can be attached in the Cloudflare dashboard.

## Local preview

```powershell
npx wrangler d1 migrations apply meshvault --local
npm run preview
```

The preview uses Wrangler's local D1 and R2 emulators. Its data is separate from the existing `.meshvault` local SQLite database.

## Existing local data

Deploying creates an empty Cloudflare database; local accounts, orders, reviews, chats, and uploaded files are not copied automatically. The built-in product catalog remains available. Do not upload `.meshvault` or its credential files to a public repository.
