import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import ImagePreview from "../components/ImagePreview";

function AdminEditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    slug: "",
    content: "",
    coverImage: "",
    status: "unpublished",
  });
  const [additionalImages, setAdditionalImages] = useState(Array(6).fill(""));

  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleAdditionalImageChange = (index, value) => {
    const nextImages = [...additionalImages];
    nextImages[index] = value;
    setAdditionalImages(nextImages);
  };

  const updateBlog = async (e) => {
    e.preventDefault();

    try {
      const authHeader = getAuthHeader();
      const imageUrls = additionalImages
        .map((imageUrl) => imageUrl.trim())
        .filter(Boolean);

      await api.put(`/api/admin/blogs/${id}`, form, authHeader);
      await api.put(
        `/api/admin/blogs/${id}/images`,
        { imageUrls },
        authHeader
      );

      alert("Update Blog Success");
      navigate("/admin/blogs");
    } catch (error) {
      alert(error.response?.data?.message || error.message || "Update Blog Failed");
    }
  };

  useEffect(() => {
    let isMounted = true;

    api
      .get(`/api/admin/blogs/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        if (!isMounted) return;

        const blog = res.data;

        if (blog) {
          const existingImages = blog.images?.map((image) => image.image_url) || [];

          setForm({
            title: blog.title,
            slug: blog.slug,
            content: blog.content,
            coverImage: blog.cover_image,
            status: blog.status,
          });
          setAdditionalImages([
            ...existingImages,
            ...Array(Math.max(0, 6 - existingImages.length)).fill(""),
          ].slice(0, 6));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <h1>Edit Artwork Blog</h1>
          <p>ปรับเนื้อหา URL slug สถานะ และภาพประกอบ</p>
        </div>

        <nav className="admin-nav">
          <Link className="button button-ghost" to="/">
            View Site
          </Link>
          <Link className="button button-ghost" to="/admin/blogs">
            Back to Blogs
          </Link>
        </nav>
      </header>

      <form className="panel panel-pad form-panel" onSubmit={updateBlog}>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="slug">Slug</label>
            <input
              id="slug"
              name="slug"
              value={form.slug}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            value={form.content}
            onChange={handleChange}
          />
        </div>

        <div className="field-grid">
          <div className="field">
            <label htmlFor="coverImage">Cover Image URL</label>
            <input
              id="coverImage"
              name="coverImage"
              value={form.coverImage}
              onChange={handleChange}
            />
            <ImagePreview
              className="image-preview-cover"
              imageUrl={form.coverImage}
              label="Cover preview"
            />
          </div>

          <div className="field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="published">published</option>
              <option value="unpublished">unpublished</option>
            </select>
          </div>
        </div>

        <h2 className="section-title">Additional Images</h2>
        <div className="image-input-grid">
          {additionalImages.map((imageUrl, index) => (
            <div
              className="field image-url-field"
              key={`additional-image-${index}`}
            >
              <label htmlFor={`additional-image-${index}`}>
                Image URL {index + 1}
              </label>
              <input
                id={`additional-image-${index}`}
                value={imageUrl}
                placeholder={`Additional Image URL ${index + 1}`}
                onChange={(e) =>
                  handleAdditionalImageChange(index, e.target.value)
                }
              />
              <ImagePreview
                className="image-preview-small"
                imageUrl={imageUrl}
                label={`Additional image ${index + 1}`}
              />
            </div>
          ))}
        </div>

        <div className="button-row">
          <button className="button button-primary" type="submit">
            Update
          </button>
          <Link className="button button-ghost" to="/admin/blogs">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default AdminEditBlog;
