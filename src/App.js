
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [page, setPage] = useState("home");
  const [blogs, setBlogs] = useState([]);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedBlog, setSelectedBlog] = useState(null);

  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [blogForm, setBlogForm] = useState({
    title: "",
    content: "",
    category: "Technology",
    image: ""
  });

  const [message, setMessage] = useState("");

  const categories = [
    "All",
    "Technology",
    "Education",
    "Lifestyle",
    "Travel",
    "Programming"
  ];

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(`${API}/blogs`);
      setBlogs(response.data);
    } catch (error) {
      setMessage("Unable to load blogs. Please check the backend.");
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const endpoint = page === "register" ? "register" : "login";

      const response = await axios.post(
        `${API}/auth/${endpoint}`,
        auth
      );

      if (page === "register") {
        setMessage("Registration successful! Please login.");
        setPage("login");
        setAuth({ name: "", email: "", password: "" });
      } else {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setToken(response.data.token);
        setUser(response.data.user);
        setPage("home");
        setMessage("Welcome back!");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/blogs`, blogForm, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setBlogForm({
        title: "",
        content: "",
        category: "Technology",
        image: ""
      });

      setMessage("Blog published successfully!");
      setPage("home");
      fetchBlogs();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to publish blog");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      await axios.delete(`${API}/blogs/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setMessage("Blog deleted successfully!");
      setSelectedBlog(null);
      fetchBlogs();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete blog");
    }
  };

  const handleLike = async (id) => {
    if (!token) {
      setMessage("Please login to like a blog.");
      setPage("login");
      return;
    }

    try {
      await axios.put(
        `${API}/blogs/${id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchBlogs();
    } catch (error) {
      setMessage("Unable to like this blog.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setPage("home");
    setMessage("Logged out successfully.");
  };

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(search.toLowerCase()) ||
      blog.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || blog.category === category;

    return matchesSearch && matchesCategory;
  });

  const isAuthor = (blog) =>
    user && blog.author?._id === user.id;

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo" onClick={() => {
          setPage("home");
          setSelectedBlog(null);
        }}>
          Blog<span>Sphere.</span>
        </div>

        <nav>
          <button onClick={() => {
            setPage("home");
            setSelectedBlog(null);
          }}>Home</button>

          <button onClick={() => setPage("home")}>Explore</button>

          {user && (
            <button onClick={() => setPage("create")}>
              Write Blog
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome">Hi, {user.name}</span>
              <button className="login-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button className="login-btn" onClick={() => setPage("login")}>
                Login
              </button>
              <button className="signup-btn" onClick={() => setPage("register")}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      {message && (
        <div className="message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {page === "home" && !selectedBlog && (
        <>
          <section className="hero">
            <div className="hero-content">
              <span className="tag">WELCOME TO BLOGSPHERE</span>
              <h1>
                Share Your Ideas.
                <br />
                <span>Inspire The World.</span>
              </h1>
              <p>
                Discover interesting stories, share your knowledge,
                and connect with people through the power of writing.
              </p>
              <button
                className="primary-btn"
                onClick={() => {
                  if (user) setPage("create");
                  else setPage("register");
                }}
              >
                Start Writing →
              </button>
            </div>
            <div className="hero-art">
              <div className="art-circle">✍️</div>
              <div className="floating-card">Ideas into stories ✨</div>
            </div>
          </section>

          <section className="blog-section">
            <div className="section-heading">
              <div>
                <span className="tag">OUR COMMUNITY</span>
                <h2>Latest <span>Articles</span></h2>
              </div>
              <span className="blog-count">{filteredBlogs.length} Articles</span>
            </div>

            <input
              className="search-box"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="categories">
              {categories.map((item) => (
                <button
                  key={item}
                  className={category === item ? "active-category" : ""}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="blog-grid">
              {filteredBlogs.map((blog) => (
                <article className="blog-card" key={blog._id}>
                  <div className="blog-image">
                    {blog.image ? (
                      <img src={blog.image} alt={blog.title} />
                    ) : (
                      <div className="image-placeholder">✍️</div>
                    )}
                    <span className="category-label">{blog.category}</span>
                  </div>

                  <div className="blog-info">
                    <p className="author">
                      By {blog.author?.name || "Unknown Author"}
                    </p>
                    <h3>{blog.title}</h3>
                    <p className="excerpt">
                      {blog.content.slice(0, 120)}...
                    </p>

                    <div className="card-footer">
                      <button onClick={() => setSelectedBlog(blog)}>
                        Read More →
                      </button>
                      <button
                        className="like-btn"
                        onClick={() => handleLike(blog._id)}
                      >
                        ♥ {blog.likes?.length || 0}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredBlogs.length === 0 && (
              <div className="empty-state">
                <h3>No articles found</h3>
                <p>Be the first person to publish an article!</p>
              </div>
            )}
          </section>
        </>
      )}

      {selectedBlog && (
        <section className="form-section">
          <button className="back-btn" onClick={() => setSelectedBlog(null)}>
            ← Back to articles
          </button>

          <div className="article-detail">
            {selectedBlog.image && (
              <img src={selectedBlog.image} alt={selectedBlog.title} />
            )}
            <span className="tag">{selectedBlog.category}</span>
            <h1>{selectedBlog.title}</h1>
            <p className="author">
              Written by {selectedBlog.author?.name || "Unknown"}
            </p>
            <p className="article-content">{selectedBlog.content}</p>

            <div className="article-actions">
              <button
                className="primary-btn"
                onClick={() => handleLike(selectedBlog._id)}
              >
                ♥ Like ({selectedBlog.likes?.length || 0})
              </button>

              {user && (isAuthor(selectedBlog) || user.role === "admin") && (
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(selectedBlog._id)}
                >
                  Delete Blog
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {(page === "login" || page === "register") && (
        <section className="form-section">
          <form className="form-card" onSubmit={handleAuth}>
            <span className="tag">BLOGSPHERE ACCOUNT</span>
            <h2>{page === "login" ? "Welcome Back!" : "Create Account"}</h2>
            <p>
              {page === "login"
                ? "Login to continue your blogging journey."
                : "Join our community and start sharing stories."}
            </p>

            {page === "register" && (
              <input
                required
                placeholder="Full Name"
                value={auth.name}
                onChange={(e) => setAuth({ ...auth, name: e.target.value })}
              />
            )}

            <input
              required
              type="email"
              placeholder="Email Address"
              value={auth.email}
              onChange={(e) => setAuth({ ...auth, email: e.target.value })}
            />

            <input
              required
              type="password"
              placeholder="Password"
              value={auth.password}
              onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            />

            <button className="primary-btn full-btn" type="submit">
              {page === "login" ? "Login" : "Register"}
            </button>

            <p className="switch-text">
              {page === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
              <button
                type="button"
                onClick={() => {
                  setPage(page === "login" ? "register" : "login");
                  setMessage("");
                }}
              >
                {page === "login" ? " Sign Up" : " Login"}
              </button>
            </p>
          </form>
        </section>
      )}

      {page === "create" && (
        <section className="form-section">
          <form className="form-card create-card" onSubmit={handleCreateBlog}>
            <span className="tag">CREATE CONTENT</span>
            <h2>Write Your Story</h2>
            <p>Share your thoughts with the BlogSphere community.</p>

            <input
              required
              placeholder="Blog Title"
              value={blogForm.title}
              onChange={(e) =>
                setBlogForm({ ...blogForm, title: e.target.value })
              }
            />

            <select
              value={blogForm.category}
              onChange={(e) =>
                setBlogForm({ ...blogForm, category: e.target.value })
              }
            >
              {categories.filter(c => c !== "All").map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <input
              placeholder="Image URL (optional)"
              value={blogForm.image}
              onChange={(e) =>
                setBlogForm({ ...blogForm, image: e.target.value })
              }
            />

            <textarea
              required
              rows="9"
              placeholder="Write your blog content here..."
              value={blogForm.content}
              onChange={(e) =>
                setBlogForm({ ...blogForm, content: e.target.value })
              }
            />

            <button className="primary-btn full-btn" type="submit">
              Publish Blog →
            </button>
          </form>
        </section>
      )}

      <footer>
        <div className="logo">Blog<span>Sphere.</span></div>
        <p>Share your ideas. Inspire the world.</p>
        <p className="copyright">© 2026 BlogSphere. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
