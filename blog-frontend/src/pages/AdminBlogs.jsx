import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const publishedCount = blogs.filter((blog) => blog.status === "published").length;
  const unpublishedCount = blogs.filter(
    (blog) => blog.status === "unpublished"
  ).length;

  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const fetchBlogs = async () => {
    const res = await api.get("/api/admin/blogs", getAuthHeader());
    setBlogs(res.data);
  };

  const publishBlog = async (id) => {
    await api.patch(`/api/admin/blogs/${id}/publish`, {}, getAuthHeader());
    fetchBlogs();
  };

  const unpublishBlog = async (id) => {
    await api.patch(`/api/admin/blogs/${id}/unpublish`, {}, getAuthHeader());
    fetchBlogs();
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("ต้องการลบ Blog นี้ใช่ไหม?")) return;

    await api.delete(`/api/admin/blogs/${id}`, getAuthHeader());
    fetchBlogs();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminUsername");
    window.location.href = "/login";
  };

  useEffect(() => {
    let isMounted = true;

    api
      .get("/api/admin/blogs", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        if (!isMounted) return;

        setBlogs(res.data);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <h1>Studio Blogs</h1>
          <p>พื้นที่จัดการบทความและภาพประกอบ</p>
        </div>

        <nav className="admin-nav">
          <Link className="button button-ghost" to="/">
            View Site
          </Link>
          <Link className="button button-primary" to="/admin/blogs/create">
            Create Blog
          </Link>
          <Link className="button button-ghost" to="/admin/comments">
            Manage Comments
          </Link>
          <button className="button" onClick={logout}>
            Logout
          </button>
        </nav>
      </header>

      <section className="metric-grid">
        <div className="metric-card">
          <span className="metric-label">All Works</span>
          <span className="metric-value">{blogs.length}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Published</span>
          <span className="metric-value">{publishedCount}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Drafts</span>
          <span className="metric-value">{unpublishedCount}</span>
        </div>
      </section>

      <div className="panel table-wrap">
        {blogs.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {blogs.map((blog) => (
                <tr key={blog.id}>
                  <td>{blog.id}</td>
                  <td>{blog.title}</td>
                  <td>{blog.slug}</td>
                  <td>
                    <span className={`status-pill status-${blog.status}`}>
                      {blog.status}
                    </span>
                  </td>
                  <td>
                    <div className="button-row">
                      <Link
                        className="button button-ghost"
                        to={`/admin/blogs/edit/${blog.id}`}
                      >
                        Edit
                      </Link>

                      <button
                        className="button button-success"
                        onClick={() => publishBlog(blog.id)}
                      >
                        Publish
                      </button>

                      <button
                        className="button button-ghost"
                        onClick={() => unpublishBlog(blog.id)}
                      >
                        Unpublish
                      </button>

                      <button
                        className="button button-danger"
                        onClick={() => deleteBlog(blog.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">ยังไม่มี Blog</div>
        )}
      </div>
    </div>
  );
}

export default AdminBlogs;
