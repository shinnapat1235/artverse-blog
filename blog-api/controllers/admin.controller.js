const jwt = require("jsonwebtoken");
const pool = require("../db");

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await pool.query(
      `SELECT * FROM users WHERE username = ? AND role = 'admin'`,
      [username]
    );

    if (rows.length === 0 || password !== rows[0].password) {
      return res.status(401).json({
        message: "Username หรือ Password ไม่ถูกต้อง",
      });
    }

    const user = rows[0];

    const token = jwt.sign(
      { id: user.id, username: user.username, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login สำเร็จ",
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProfile = (req, res) => {
  res.json({
    message: "Admin access success",
    user: req.user,
  });
};

const getComments = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT *
      FROM comments
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveComment = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE comments SET status = 'approved' WHERE id = ?`,
      [id]
    );

    res.json({ message: "Comment approved" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const rejectComment = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE comments SET status = 'rejected' WHERE id = ?`,
      [id]
    );

    res.json({ message: "Comment rejected" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBlog = async (req, res) => {
  try {
    const { title, slug, content, coverImage, status } = req.body;

    if (!title || !slug || !content) {
      return res.status(400).json({
        message: "กรุณากรอก title, slug, content",
      });
    }

    await pool.query(
      `
      INSERT INTO blogs (title, slug, content, cover_image, status)
      VALUES (?, ?, ?, ?, ?)
      `,
      [title, slug, content, coverImage || null, status || "unpublished"]
    );

    res.status(201).json({ message: "Create blog success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBlogs = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT *
      FROM blogs
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    const [blogRows] = await pool.query(
      `SELECT * FROM blogs WHERE id = ?`,
      [id]
    );

    if (blogRows.length === 0) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const [imageRows] = await pool.query(
      `
      SELECT id, image_url
      FROM blog_images
      WHERE blog_id = ?
      ORDER BY id ASC
      `,
      [id]
    );

    res.json({
      ...blogRows[0],
      images: imageRows,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, content, coverImage, status } = req.body;

    await pool.query(
      `
      UPDATE blogs
      SET title = ?, slug = ?, content = ?, cover_image = ?, status = ?
      WHERE id = ?
      `,
      [title, slug, content, coverImage, status, id]
    );

    res.json({ message: "Update blog success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const replaceBlogImages = async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrls = [] } = req.body;

    if (!Array.isArray(imageUrls)) {
      return res.status(400).json({ message: "imageUrls ต้องเป็น array" });
    }

    const cleanImageUrls = imageUrls
      .map((imageUrl) => String(imageUrl || "").trim())
      .filter(Boolean);

    if (cleanImageUrls.length > 6) {
      return res.status(400).json({
        message: "เพิ่มรูปเพิ่มเติมได้ไม่เกิน 6 รูป รวมกับรูปปกสูงสุด 7 รูป",
      });
    }

    await pool.query(`DELETE FROM blog_images WHERE blog_id = ?`, [id]);

    if (cleanImageUrls.length > 0) {
      await Promise.all(
        cleanImageUrls.map((imageUrl) =>
          pool.query(
            `INSERT INTO blog_images (blog_id, image_url) VALUES (?, ?)`,
            [id, imageUrl]
          )
        )
      );
    }

    res.json({ message: "Update blog images success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBlogSlug = async (req, res) => {
  try {
    const { id } = req.params;
    const { slug } = req.body;

    if (!slug) {
      return res.status(400).json({ message: "กรุณากรอก slug" });
    }

    await pool.query(
      `UPDATE blogs SET slug = ? WHERE id = ?`,
      [slug, id]
    );

    res.json({ message: "Update slug success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(`DELETE FROM comments WHERE blog_id = ?`, [id]);
    await pool.query(`DELETE FROM blog_images WHERE blog_id = ?`, [id]);
    await pool.query(`DELETE FROM blogs WHERE id = ?`, [id]);

    res.json({ message: "Delete blog success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const publishBlog = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE blogs SET status = 'published' WHERE id = ?`,
      [id]
    );

    res.json({ message: "Publish blog success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const unpublishBlog = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE blogs SET status = 'unpublished' WHERE id = ?`,
      [id]
    );

    res.json({ message: "Unpublish blog success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addBlogImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ message: "กรุณากรอก imageUrl" });
    }

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM blog_images WHERE blog_id = ?`,
      [id]
    );

    if (countRows[0].total >= 6) {
      return res.status(400).json({
        message: "เพิ่มรูปเพิ่มเติมได้ไม่เกิน 6 รูป รวมกับรูปปกสูงสุด 7 รูป",
      });
    }

    await pool.query(
      `INSERT INTO blog_images (blog_id, image_url) VALUES (?, ?)`,
      [id, imageUrl]
    );

    res.status(201).json({ message: "Add blog image success" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  login,
  getProfile,
  getComments,
  approveComment,
  rejectComment,
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  replaceBlogImages,
  updateBlogSlug,
  deleteBlog,
  publishBlog,
  unpublishBlog,
  addBlogImage,
};
