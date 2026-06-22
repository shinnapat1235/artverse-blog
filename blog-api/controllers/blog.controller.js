const pool = require("../db");

const getBlogs = async (req, res) => {
  try {
    const search = req.query.search || "";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      `
      SELECT *
      FROM blogs
      WHERE status = 'published'
      AND title LIKE ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
      `,
      [`%${search}%`, limit, offset]
    );

    const [countRows] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM blogs
      WHERE status = 'published'
      AND title LIKE ?
      `,
      [`%${search}%`]
    );

    res.json({
      data: rows,
      pagination: {
        total: countRows[0].total,
        page,
        limit,
        totalPages: Math.ceil(countRows[0].total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    await pool.query(
      `UPDATE blogs SET view_count = view_count + 1 WHERE slug = ?`,
      [slug]
    );

    const [blogRows] = await pool.query(
      `SELECT * FROM blogs WHERE slug = ?`,
      [slug]
    );

    if (blogRows.length === 0) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const blog = blogRows[0];

    const [imageRows] = await pool.query(
      `
      SELECT id, image_url
      FROM blog_images
      WHERE blog_id = ?
      ORDER BY id ASC
      `,
      [blog.id]
    );

    res.json({
      ...blog,
      images: imageRows,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBlogs,
  getBlogBySlug,
};
