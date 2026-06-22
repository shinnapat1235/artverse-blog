import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import PublicAuthNav from "../components/PublicAuthNav";
import "./BlogList.css";

const EXCERPT_LIMIT = 100;
const SORT_OPTIONS = [
  { value: "latest", label: "ล่าสุด" },
  { value: "popular", label: "คนดูเยอะ" },
  { value: "az", label: "A-Z" },
];
const MOOD_OPTIONS = [
  { value: "studio", label: "Studio" },
  { value: "warm", label: "Warm" },
  { value: "night", label: "Night" },
  { value: "pop", label: "Pop" },
  { value: "forest", label: "Forest" },
  { value: "rose", label: "Rose" },
];

const getExcerpt = (content = "") => content.slice(0, EXCERPT_LIMIT);

const getRemainingText = (content = "") => content.slice(EXCERPT_LIMIT);

const getTopViewedBlogs = (items = []) =>
  [...items]
    .sort(
      (firstBlog, secondBlog) =>
        (secondBlog.view_count || 0) - (firstBlog.view_count || 0)
    )
    .slice(0, 5);

const formatThaiDate = (date) =>
  new Date(date).toLocaleString("th-TH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [sortMode, setSortMode] = useState("latest");
  const [moodMode, setMoodMode] = useState("studio");
  const [popularBlogs, setPopularBlogs] = useState([]);
  const sortedBlogs = useMemo(() => {
    const nextBlogs = [...blogs];

    if (sortMode === "popular") {
      return nextBlogs.sort(
        (firstBlog, secondBlog) =>
          (secondBlog.view_count || 0) - (firstBlog.view_count || 0)
      );
    }

    if (sortMode === "az") {
      return nextBlogs.sort((firstBlog, secondBlog) =>
        firstBlog.title.localeCompare(secondBlog.title, "th")
      );
    }

    return nextBlogs.sort(
      (firstBlog, secondBlog) =>
        new Date(secondBlog.created_at) - new Date(firstBlog.created_at)
    );
  }, [blogs, sortMode]);
  const spotlightCount = sortedBlogs.length;
  const spotlightBlogs = sortedBlogs;
  const featuredBlog = spotlightBlogs[spotlightIndex] || sortedBlogs[0];
  const currentSortLabel =
    SORT_OPTIONS.find((option) => option.value === sortMode)?.label || "ล่าสุด";
  const currentPage = pagination?.page || page;
  const totalPages = pagination?.totalPages || 1;
  const archiveProgress = Math.min(
    100,
    Math.max(0, (currentPage / totalPages) * 100)
  );

  const fetchBlogs = async (keyword = "", currentPage = 1) => {
    const res = await api.get(
      `/api/blogs?search=${encodeURIComponent(
        keyword
      )}&page=${currentPage}&limit=10`
    );

    setBlogs(res.data.data);
    setPagination(res.data.pagination);
    setPage(currentPage);
    setSpotlightIndex(0);
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      const [blogRes, totalPopularRes] = await Promise.all([
        api.get("/api/blogs?search=&page=1&limit=10"),
        api.get("/api/blogs?search=&page=1&limit=1"),
      ]);

      if (!isMounted) return;

      setBlogs(blogRes.data.data);
      setPagination(blogRes.data.pagination);
      setPage(1);
      setSpotlightIndex(0);

      const totalBlogs = totalPopularRes.data.pagination?.total || 0;

      if (totalBlogs <= 0) {
        setPopularBlogs([]);
        return;
      }

      const popularRes = await api.get(
        `/api/blogs?search=&page=1&limit=${totalBlogs}`
      );

      if (!isMounted) return;
      setPopularBlogs(getTopViewedBlogs(popularRes.data.data));
    };

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (spotlightCount <= 1) return undefined;

    const timer = window.setInterval(() => {
      setSpotlightIndex((currentIndex) => (currentIndex + 1) % spotlightCount);
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [spotlightCount]);

  return (
    <div className={`page-shell blog-list-page mood-${moodMode}`} id="top">
      <aside className="blog-context-rail" aria-label="Blog page summary">
        <span className="rail-eyebrow">Archive Status</span>

        <div className="archive-total">
          <strong>{pagination?.total || blogs.length}</strong>
          <small>Total Works</small>
        </div>

        <div className="archive-progress">
          <div>
            <span>Page</span>
            <b>
              {currentPage} / {totalPages}
            </b>
          </div>
          <span
            className="archive-progress-track"
            aria-hidden="true"
            style={{ "--archive-progress": `${archiveProgress}%` }}
          />
        </div>

        <div className="archive-mini-grid">
          <div>
            <b>{blogs.length}</b>
            <span>Showing</span>
          </div>
          <div>
            <b>{currentSortLabel}</b>
            <span>Sort</span>
          </div>
        </div>

        {search && (
          <button
            className="archive-search-chip"
            type="button"
            onClick={() => {
              setSearch("");
              fetchBlogs("", 1);
            }}
          >
            Clear "{search}"
          </button>
        )}

        <div className="mood-dial" aria-label="เลือก mood สีของหน้า">
          <span className="rail-eyebrow">Mood Dial</span>
          <div className="mood-dial-buttons">
            {MOOD_OPTIONS.map((option) => (
              <button
                className={moodMode === option.value ? "is-active" : ""}
                key={option.value}
                type="button"
                onClick={() => setMoodMode(option.value)}
              >
                <span className={`mood-swatch mood-swatch-${option.value}`} />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <nav className="blog-jump-rail" aria-label="Quick section navigation">
        <div className="rail-block">
          <span className="rail-eyebrow">Jump</span>
          <a href="#top">Top</a>
          <a href="#spotlight">Spotlight</a>
          <a href="#search">Search</a>
          <a href="#works">Works</a>
        </div>

        {popularBlogs.length > 0 && (
          <div className="rail-block rail-popular">
            <span className="rail-eyebrow">Popular</span>
            {popularBlogs.map((blog) => (
              <Link key={`popular-${blog.id}`} to={`/blog/${blog.slug}`}>
                <strong>{blog.title}</strong>
                <small>{blog.view_count || 0} views</small>
              </Link>
            ))}
          </div>
        )}
      </nav>

      <header className="page-header">
        <div>
          <span className="page-eyebrow">Art Journal</span>
          <h1>คลังศิลป์</h1>
          <p>พื้นที่รวมบทความและภาพประกอบในรูปแบบนิทรรศการออนไลน์</p>
        </div>

        <PublicAuthNav />
      </header>

      {featuredBlog && (
        <section className="spotlight-panel" id="spotlight">
          <Link
            className="spotlight-image"
            key={`spotlight-image-${featuredBlog.id}`}
            to={`/blog/${featuredBlog.slug}`}
          >
            <img src={featuredBlog.cover_image} alt={featuredBlog.title} />
          </Link>

          <div
            className="spotlight-content"
            key={`spotlight-content-${featuredBlog.id}`}
          >
            <div className="spotlight-topline">
              <span className="spotlight-kicker">Featured Work</span>
              {spotlightCount > 1 && (
                <span className="spotlight-counter">
                  {spotlightIndex + 1} / {spotlightCount}
                </span>
              )}
            </div>

            <h2>{featuredBlog.title}</h2>
            <p>{featuredBlog.content?.slice(0, 220)}...</p>

            <div className="spotlight-meta">
              <span>{formatThaiDate(featuredBlog.created_at)}</span>
              <span>Views {featuredBlog.view_count || 0}</span>
            </div>

            <Link className="button button-primary" to={`/blog/${featuredBlog.slug}`}>
              View Artwork
            </Link>

            {spotlightBlogs.length > 1 && (
              <div className="spotlight-controls" aria-label="เลือกงานเด่น">
                {spotlightBlogs.map((blog, index) => (
                  <button
                    className={`spotlight-dot ${
                      index === spotlightIndex ? "is-active" : ""
                    }`}
                    key={`spotlight-dot-${blog.id}`}
                    type="button"
                    aria-label={`แสดงงานเด่น ${index + 1}`}
                    onClick={() => setSpotlightIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="quick-stats">
        <div>
          <span className="stat-value">{pagination?.total || blogs.length}</span>
          <span className="stat-label">Total Works</span>
        </div>
        <div>
          <span className="stat-value">{blogs.length}</span>
          <span className="stat-label">Showing</span>
        </div>
        <div>
          <span className="stat-value">{pagination?.page || page}</span>
          <span className="stat-label">Current Page</span>
        </div>
      </section>

      <div className="blog-search panel" id="search">
        <input
          type="text"
          placeholder="ค้นหา Blog"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="button button-primary"
          onClick={() => fetchBlogs(search, 1)}
        >
          Search
        </button>
      </div>

      {blogs.length > 0 && (
        <section className="browse-tools panel" aria-label="Blog browse tools">
          <div className="browse-tools-summary">
            <span className="section-kicker">Browse</span>
            <strong>{blogs.length} works on this page</strong>
            <small>Page {pagination?.page || page}</small>
          </div>

          <div className="sort-control" role="group" aria-label="Sort blogs">
            {SORT_OPTIONS.map((option) => (
              <button
                className={sortMode === option.value ? "is-active" : ""}
                key={option.value}
                type="button"
                onClick={() => {
                  setSortMode(option.value);
                  setSpotlightIndex(0);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {sortedBlogs.length > 0 ? (
        <div className="blog-grid" id="works">
          {sortedBlogs.map((blog) => {
            const remainingText = getRemainingText(blog.content);

            return (
              <Link
                className="blog-card"
                key={blog.id}
                to={`/blog/${blog.slug}`}
              >
                <img
                  className="blog-card-cover"
                  src={blog.cover_image}
                  alt={blog.title}
                />

                <div className="blog-card-title">
                  <h2>{blog.title}</h2>
                </div>

                <p className="blog-card-excerpt">
                  {getExcerpt(blog.content)}
                  {remainingText && (
                    <span
                      className="blog-card-more"
                      data-more={remainingText}
                      title={remainingText}
                    >
                      ...
                    </span>
                  )}
                </p>
                <p className="blog-card-date">
                  {formatThaiDate(blog.created_at)}
                </p>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">ไม่พบ Blog</div>
      )}

      {pagination && (
        <div className="blog-pagination">
          <button
            className="button button-ghost"
            disabled={page <= 1}
            onClick={() => fetchBlogs(search, page - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} / {pagination.totalPages}
          </span>

          <button
            className="button button-ghost"
            disabled={page >= pagination.totalPages}
            onClick={() => fetchBlogs(search, page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default BlogList;
