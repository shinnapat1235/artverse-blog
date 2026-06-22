import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import BlogList from "./pages/BlogList";
import BlogDetail from "./pages/BlogDetail";
import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import AdminBlogs from "./pages/AdminBlogs";
import AdminComments from "./pages/AdminComments";
import AdminCreateBlog from "./pages/AdminCreateBlog";
import AdminEditBlog from "./pages/AdminEditBlog";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/login" element={<UserLogin />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/admin/login" element={<UserLogin />} />
        <Route
          path="/admin/blogs"
          element={
            <ProtectedRoute>
              <AdminBlogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/comments"
          element={
            <ProtectedRoute>
              <AdminComments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/blogs/create"
          element={
            <ProtectedRoute>
              <AdminCreateBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/blogs/edit/:id"
          element={
            <ProtectedRoute>
              <AdminEditBlog />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
