const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, "books.json");

// Async utility functions using fs.promises
const fsp = fs.promises;

async function readBooks() {
  try {
    const data = await fsp.readFile(DATA_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    // If file doesn't exist, return empty array. Log other errors.
    if (err.code === 'ENOENT') {
      console.warn("books.json not found, returning empty array");
      return [];
    }
    console.error("Error reading books.json:", err);
    return [];
  }
}

async function writeBooks(books) {
  try {
    await fsp.writeFile(DATA_FILE, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing books.json:", err);
    throw err;
  }
}

// GET /books → return all books
app.get("/books", async (req, res) => {
  const books = await readBooks();
  res.json(books);
});

// BONUS: GET /books/available → return only available books
app.get("/books/available", async (req, res) => {
  const books = await readBooks();
  const availableBooks = books.filter(b => b.available === true);
  res.json(availableBooks);
});

// POST /books → add new book with auto-increment ID
app.post("/books", async (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || typeof available !== "boolean") {
    return res.status(400).json({ error: "Invalid input format" });
  }

  const books = await readBooks();
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;

  const newBook = { id: newId, title, author, available };
  books.push(newBook);
  try {
    await writeBooks(books);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to write data' });
  }

  res.status(201).json(newBook);
});

// PUT /books/:id → update title, author, or availability
app.put("/books/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = await readBooks();
  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[bookIndex].title = title;
  if (author !== undefined) books[bookIndex].author = author;
  if (available !== undefined) books[bookIndex].available = available;

  try {
    await writeBooks(books);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to write data' });
  }

  res.json(books[bookIndex]);
});

// DELETE /books/:id → delete a book by id
app.delete("/books/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const books = await readBooks();
  const updatedBooks = books.filter(b => b.id !== id);

  if (books.length === updatedBooks.length) {
    return res.status(404).json({ error: "Book not found" });
  }

  try {
    await writeBooks(updatedBooks);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to write data' });
  }

  res.json({ message: `Book with id ${id} deleted successfully` });
});

// Error handling for invalid routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`📚 Book API running on http://localhost:${PORT}`);
});
