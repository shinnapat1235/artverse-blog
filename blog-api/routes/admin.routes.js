const express = require("express");
const verifyToken = require("../middleware/auth.middleware");
const {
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
} = require("../controllers/admin.controller");

const router = express.Router();

router.post("/login", login);
router.get("/profile", verifyToken, getProfile);
router.get("/comments", verifyToken, getComments);
router.patch("/comments/:id/approve", verifyToken, approveComment);
router.patch("/comments/:id/reject", verifyToken, rejectComment);
router.post("/blogs", verifyToken, createBlog);
router.get("/blogs", verifyToken, getBlogs);
router.get("/blogs/:id", verifyToken, getBlogById);
router.put("/blogs/:id", verifyToken, updateBlog);
router.put("/blogs/:id/images", verifyToken, replaceBlogImages);
router.patch("/blogs/:id/slug", verifyToken, updateBlogSlug);
router.delete("/blogs/:id", verifyToken, deleteBlog);
router.patch("/blogs/:id/publish", verifyToken, publishBlog);
router.patch("/blogs/:id/unpublish", verifyToken, unpublishBlog);
router.post("/blogs/:id/images", verifyToken, addBlogImage);

module.exports = router;
