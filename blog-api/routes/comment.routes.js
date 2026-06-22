const express = require("express");
const {
  getBlogComments,
  createComment,
} = require("../controllers/comment.controller");

const router = express.Router();

router.get("/blogs/:id/comments", getBlogComments);
router.post("/comments", createComment);

module.exports = router;
