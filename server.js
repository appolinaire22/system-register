const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const morgan = require("morgan");

const app = express();
const PORT = 5000;
const SECRET_KEY = "library_secret_key";

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

/* ==================================================
   DATABASE CONNECTION
================================================== */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "manage",
});

db.connect((err) => {
  if (err) {
    console.log("Database connection failed");
  } else {
    console.log("MySQL Connected");
  }
});

/* ==================================================
   JWT AUTH MIDDLEWARE
================================================== */
function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = auth.slice("Bearer ".length);

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded; // { id, role }
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
}

/* ==================================================
   REGISTER USER
================================================== */
app.post("/register", async (req, res) => {
  try {
    const { name, email, role, password } = req.body;

    if (!name || !email || !role || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: name, email, role, password",
      });
    }

    // Check if user already exists
    const checkSql = "SELECT email FROM user WHERE email = ?";
    db.query(checkSql, [email], async (checkErr, results) => {
      if (checkErr) {
        return res.status(500).json({
          success: false,
          message: "Database error occurred",
        });
      }

      if (results.length > 0) {
        return res.status(409).json({
          success: false,
          message:
            "User already exists with this email. Please use different credentials or login instead.",
        });
      }

      // Email doesn't exist, proceed with registration
      const hashedPassword = await bcrypt.hash(password, 10);
      const sql =
        "INSERT INTO user (name,email,role,password) VALUES (?,?,?,?)";

      db.query(sql, [name, email, role, hashedPassword], (err) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again.",
          });
        }
        res.status(201).json({
          success: true,
          message: "Account created successfully! Please login.",
        });
      });
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

/* ==================================================
   LOGIN USER
================================================== */
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const sql = "SELECT * FROM user WHERE email=?";

  db.query(sql, [email], async (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Login error", error: err.message });
    }

    if (result.length === 0) {
      return res.json({ message: "User not found" });
    }

    const user = result[0];

    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.json({ message: "Wrong password" });
      }

      const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, {
        expiresIn: "1d",
      });

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (e) {
      return res.status(500).json({ message: "Password compare failed" });
    }
  });
});

/* ==================================================
   BOOKS CRUD (ADMIN PROTECTED WRITE)
================================================== */
app.post("/books", verifyToken, requireAdmin, (req, res) => {
  const { title, author, nameuser } = req.body;

  if (!title || !author || !nameuser) {
    return res
      .status(400)
      .json({ message: "title, author, nameuser are required" });
  }

  const sql = "INSERT INTO books (title,author,nameuser) VALUES (?,?,?)";
  db.query(sql, [title, author, nameuser], (err) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Add book failed", error: err.message });
    }
    res.json({ message: "Book added successfully" });
  });
});

app.get("/books", (req, res) => {
  const sql = "SELECT * FROM books";
  db.query(sql, (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Get books failed", error: err.message });
    }
    res.json(result);
  });
});

app.get("/books/:id", (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM books WHERE id=?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Get book failed", error: err.message });
    }
    res.json(result);
  });
});

app.put("/books/:id", verifyToken, requireAdmin, (req, res) => {
  const id = req.params.id;
  const { title, author, nameuser } = req.body;

  if (!title || !author || !nameuser) {
    return res
      .status(400)
      .json({ message: "title, author, nameuser are required" });
  }

  const sql = "UPDATE books SET title=?, author=?, nameuser=? WHERE id=?";
  db.query(sql, [title, author, nameuser, id], (err) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Update book failed", error: err.message });
    }
    res.json({ message: "Book updated successfully" });
  });
});

app.delete("/books/:id", verifyToken, requireAdmin, (req, res) => {
  const id = req.params.id;

  const sql = "DELETE FROM books WHERE id=?";
  db.query(sql, [id], (err) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Delete book failed", error: err.message });
    }
    res.json({ message: "Book deleted successfully" });
  });
});

/* ==================================================
   REVIEWS (BORROWER PROTECTED WRITE)
================================================== */
app.post("/reviews", verifyToken, (req, res) => {
  const { bookId, reviewText, rating, borrowerName } = req.body;

  if (!bookId || !reviewText || !rating || !borrowerName) {
    return res.status(400).json({
      message: "bookId, reviewText, rating, and borrowerName are required",
    });
  }

  const sql =
    "INSERT INTO reviews (bookId,reviewText,rating,borrowerName) VALUES (?,?,?,?)";
  db.query(sql, [bookId, reviewText, rating, borrowerName], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Add review failed",
        error: err.message,
      });
    }
    res.json({
      success: true,
      message: "Review added successfully",
    });
  });
});

app.get("/reviews/:bookId", (req, res) => {
  const bookId = req.params.bookId;
  const sql = "SELECT * FROM reviews WHERE bookId=?";
  db.query(sql, [bookId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Get reviews failed",
        error: err.message,
      });
    }
    res.json(result);
  });
});

/* ==================================================
   START SERVER
================================================== */
app.listen(PORT, () => {
  console.log(`Server running on:http://localhost:${PORT}`);
});
