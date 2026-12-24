# MRS Movies frontend

Next.js (React and TypeScript) website for the
[Movie Reservation System](https://github.com/shivam-yadav23/movie-reservation-system) backend.

## Run it

You need Node.js 20.9 or newer.

    cp .env.example .env.local
    npm install
    npm run dev

Open http://localhost:3000. `API_URL` in `.env.local` is the address of the backend: the live one by default, or
`http://localhost:8080` to use one running on your computer.

## How it works

- The browser only talks to this website. Its server passes requests on to the backend, so the backend needs no CORS
  setting for it.
- The access and refresh tokens are kept in HttpOnly cookies, which JavaScript on the page cannot read.
- When the access token runs out, a new one is fetched once and the request is repeated. Open tabs share this through a
  browser lock, because the backend ends all sessions if a refresh token is used twice.
- Nothing is cached: every screen reads the current state from the backend.
- Which screens and buttons a role sees is only for convenience. The backend decides what is allowed.

| Folder | Contents |
|---|---|
| `src/app/(auth)` | Sign in and sign up |
| `src/app/(app)` | Movies, seats, tickets, account and the admin screens |
| `src/app/api` | The server part that holds the tokens and calls the backend |
| `src/components` | Shared parts such as posters, tickets, dialogs and form fields |
| `src/lib` | API client, types and formatting |

The app name, time zone and seat limit are in `src/lib/config.ts`.

## Deploy

On Vercel: import the GitHub repository and add the environment variable `API_URL`.
