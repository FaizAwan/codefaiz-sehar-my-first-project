# Terbiyah Academy

A Hadith learning website with a Node.js + Express backend and a secure admin login.

## Requirements
- Node.js 18 or newer (https://nodejs.org)
- npm (installed with Node.js)

## One-time setup

1. Open a terminal in the project folder.
2. Install everything the project needs:
   ```
   npm run setup
   ```
   This installs the npm packages (express, dotenv) and creates a `.env` file.
3. Open `.env` and set your own values:
   ```
   ADMIN_ID=your-admin-id
   ADMIN_PASSWORD=your-strong-password
   ```

## Run the website

```
npm start
```

Then open http://localhost:3000 in your browser. Use the Admin section to sign in.

For development (restarts automatically when server.js changes):

```
npm run dev
```

## Important
- Always open the site through http://localhost:3000, not by double-clicking index.html. The admin login needs the server.
- Never share or commit your `.env` file. It is listed in `.gitignore`.
- Do not use the old password from earlier versions; choose a new one in `.env`.