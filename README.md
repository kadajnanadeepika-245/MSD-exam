# MSD Exam — Book API

This is a small Express.js API that manages a list of books stored in a local `books.json` file. No external database is used.

Features
- GET /books — return all books
- GET /books/available — return only available books
- POST /books — add a book (body: { title, author, available }) — assigns auto-increment id
- PUT /books/:id — update book fields
- DELETE /books/:id — delete a book by id

How to run locally

```powershell
cd "C:\Users\dashi\OneDrive\Desktop\MSD exam"
npm install
node server.js
# or in background
Start-Process -NoNewWindow -FilePath node -ArgumentList 'server.js'
```

Repository / GitHub

To publish this project to GitHub (one-time steps):

1. Create a repository on GitHub (either via web or using the `gh` CLI). Example using GitHub CLI:

```powershell
# makes a public repo and pushes the current branch
gh repo create <OWNER>/<REPO> --public --source . --remote origin --push --confirm
```

2. Or manually (web):

```powershell
git remote add origin https://github.com/<OWNER>/<REPO>.git
git branch -M main
git push -u origin main
```

Notes
- The API uses `books.json` in the project root as the data store.
- The server uses async file I/O (fs.promises) and handles a missing `books.json` by returning an empty list and creating the file on POST.

License: ISC
