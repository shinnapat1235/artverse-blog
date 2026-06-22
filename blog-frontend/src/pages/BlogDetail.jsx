import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import PublicAuthNav from "../components/PublicAuthNav";
import "./BlogDetail.css";

const formatThaiDate = (date) =>
  new Date(date).toLocaleString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function BlogDetail() {
  const { slug } = useParams();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  const [senderName, setSenderName] = useState("");
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    let isMounted = true;

    api.get(`/api/blogs/${slug}`).then(async (res) => {
      const commentRes = await api.get(`/api/blogs/${res.data.id}/comments`);

      if (!isMounted) return;

      setBlog(res.data);
      setComments(commentRes.data);
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!selectedImage) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  const submitComment = async (e) => {
    e.preventDefault();

    try {
      await api.post("/api/comments", {
        blogId: blog.id,
        senderName,
        commentText,
      });

      alert("ส่ง Comment สำเร็จ กรุณารอ Admin อนุมัติ");
      setSenderName("");
      setCommentText("");
    } catch (error) {
      alert(error.response?.data?.message || "เกิดข้อผิดพลาด");
    }
  };

  if (!blog) return <h1 className="page-shell">Loading...</h1>;

  return (
    <div className="page-shell blog-detail-page">
      <div className="detail-actions">
        <Link className="button button-ghost" to="/">
          Back to Blogs
        </Link>
        <PublicAuthNav className="detail-auth-actions" />
      </div>

      <article className="blog-detail">
        <img className="blog-detail-cover" src={blog.cover_image} alt={blog.title} />

        <div className="blog-detail-body panel panel-pad">
          <div className="blog-detail-meta">
            <span>วันที่โพสต์: {formatThaiDate(blog.created_at)}</span>
            <span>Views: {blog.view_count}</span>
          </div>

          <h1>{blog.title}</h1>
          <p className="blog-detail-content">{blog.content}</p>
        </div>
      </article>

      {blog.images?.length > 0 && (
        <section className="panel panel-pad">
          <h2 className="section-title">รูปเพิ่มเติม</h2>
          <div className="blog-gallery">
            {blog.images.map((image) => (
              <button
                className="blog-gallery-item"
                key={image.id}
                type="button"
                onClick={() => setSelectedImage(image)}
              >
                <img src={image.image_url} alt={blog.title} />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="blog-comment-layout">
        <form className="panel panel-pad form-panel" onSubmit={submitComment}>
          <div>
            <h2 className="section-title">Comment</h2>
          </div>

          <div className="field">
            <label htmlFor="senderName">ชื่อผู้ส่ง</label>
            <input
              id="senderName"
              type="text"
              placeholder="ชื่อผู้ส่ง"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="commentText">ข้อความ</label>
            <textarea
              id="commentText"
              placeholder="ข้อความ Comment ภาษาไทยหรือตัวเลขเท่านั้น"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>

          <button className="button button-primary" type="submit">
            ส่ง Comment
          </button>
        </form>

        <div className="panel panel-pad">
          <h2 className="section-title">ความคิดเห็นที่อนุมัติแล้ว</h2>

          {comments.length === 0 ? (
            <div className="empty-state">ยังไม่มีความคิดเห็น</div>
          ) : (
            <div className="comment-list">
              {comments.map((comment) => (
                <div className="comment-card" key={comment.id}>
                  <strong>{comment.sender_name}</strong>
                  <p>{comment.comment_text}</p>
                  <small>{formatThaiDate(comment.created_at)}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedImage && (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="รูปภาพเพิ่มเติม"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="image-lightbox-close"
            type="button"
            onClick={() => setSelectedImage(null)}
          >
            Close
          </button>
          <img
            src={selectedImage.image_url}
            alt={blog.title}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default BlogDetail;
