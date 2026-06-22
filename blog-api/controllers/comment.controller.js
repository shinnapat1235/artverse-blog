const pool = require("../db");

const getBlogComments = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT id, sender_name, comment_text, created_at
      FROM comments
      WHERE blog_id = ?
      AND status = 'approved'
      ORDER BY created_at DESC
      `,
      [id]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createComment = async (req, res) => {
  try {
    const { blogId, senderName, commentText } = req.body;

    if (!blogId || !senderName || !commentText) {
      return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบ" });
    }

    const thaiNumberRegex = /^[ก-๙0-9\s]+$/;

    if (!thaiNumberRegex.test(commentText)) {
      return res.status(400).json({
        message: "Comment ต้องเป็นภาษาไทยและ/หรือตัวเลขเท่านั้น",
      });
    }

    await pool.query(
      `
      INSERT INTO comments (blog_id, sender_name, comment_text, status)
      VALUES (?, ?, ?, 'pending')
      `,
      [blogId, senderName, commentText]
    );

    res.status(201).json({
      message: "ส่ง Comment สำเร็จ กรุณารอ Admin อนุมัติ",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBlogComments,
  createComment,
};
