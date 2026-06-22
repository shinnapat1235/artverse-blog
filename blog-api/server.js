const express = require("express");
const cors = require("cors");
const pool = require("./db");
const blogRoutes = require("./routes/blog.routes");
const commentRoutes = require("./routes/comment.routes");
const adminRoutes = require("./routes/admin.routes");
const userRoutes = require("./routes/user.routes");

require("dotenv").config();

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Blog API Running");
});

app.get("/api/test-db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT DATABASE() AS database_name");
    res.json(rows[0]);
  } catch (error) {
    console.error("Database test failed", {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      message: error.message,
    });

    res.status(500).json({
      message: error.message || error.code || "Database connection failed",
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
    });
  }
});

app.use("/api/blogs", blogRoutes);
app.use("/api", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});


