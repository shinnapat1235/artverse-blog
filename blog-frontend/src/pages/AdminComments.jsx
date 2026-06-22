import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminComments() {
  const [comments, setComments] = useState([]);
  const pendingCount = comments.filter(
    (comment) => comment.status === "pending"
  ).length;
  const approvedCount = comments.filter(
    (comment) => comment.status === "approved"
  ).length;
  const rejectedCount = comments.filter(
    (comment) => comment.status === "rejected"
  ).length;

  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const fetchComments = async () => {
    const res = await api.get("/api/admin/comments", getAuthHeader());
    setComments(res.data);
  };

  const approveComment = async (id) => {
    await api.patch(`/api/admin/comments/${id}/approve`, {}, getAuthHeader());
    fetchComments();
  };

  const rejectComment = async (id) => {
    await api.patch(`/api/admin/comments/${id}/reject`, {}, getAuthHeader());
    fetchComments();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminUsername");
    window.location.href = "/login";
  };

  useEffect(() => {
    let isMounted = true;

    api
      .get("/api/admin/comments", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        if (!isMounted) return;

        setComments(res.data);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <h1>Comment Review</h1>
          <p>พื้นที่คัดกรองเสียงตอบรับจากผู้ชม</p>
        </div>

        <nav className="admin-nav">
          <Link className="button button-ghost" to="/">
            View Site
          </Link>
          <Link className="button button-ghost" to="/admin/blogs">
            Back to Blogs
          </Link>
          <button className="button" onClick={logout}>
            Logout
          </button>
        </nav>
      </header>

      <section className="metric-grid">
        <div className="metric-card">
          <span className="metric-label">Pending</span>
          <span className="metric-value">{pendingCount}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Approved</span>
          <span className="metric-value">{approvedCount}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Rejected</span>
          <span className="metric-value">{rejectedCount}</span>
        </div>
      </section>

      <div className="panel table-wrap">
        {comments.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Blog ID</th>
                <th>Name</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {comments.map((comment) => (
                <tr key={comment.id}>
                  <td>{comment.id}</td>
                  <td>{comment.blog_id}</td>
                  <td>{comment.sender_name}</td>
                  <td>{comment.comment_text}</td>
                  <td>
                    <span className={`status-pill status-${comment.status}`}>
                      {comment.status}
                    </span>
                  </td>
                  <td>
                    <div className="button-row">
                      <button
                        className="button button-success"
                        onClick={() => approveComment(comment.id)}
                      >
                        Approve
                      </button>
                      <button
                        className="button button-danger"
                        onClick={() => rejectComment(comment.id)}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">ยังไม่มี Comment</div>
        )}
      </div>
    </div>
  );
}

export default AdminComments;
