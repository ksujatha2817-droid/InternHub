# InternHub API and Website

This folder contains the Express API and its browser-based internship board.
The SQLite database is created locally on first run and is not included in Git.

## Run locally

```sh
npm install
node server.js
```

Open <http://127.0.0.1:3000/>. The API listens on loopback only.

The API endpoints are listed at <http://127.0.0.1:3000/api/internships>.

GitHub Pages can host static files, but it cannot run this Node.js server or
SQLite database. The site in this folder therefore needs a Node.js host for
public API functionality.
