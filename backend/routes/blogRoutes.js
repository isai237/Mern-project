
const express = require("express");
const Blog = require("../models/Blog");
const protect = require("../middleware/auth");

const router = express.Router();

// 1. Get all blogs
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate("author", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(blogs);

  } catch (error) {
    console.log("Get Blogs Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// 2. Get single blog
router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate("author", "name");

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    res.status(200).json(blog);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Create blog
router.post("/", protect, async (req, res) => {
  try {
    const { title, content, category, image } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required"
      });
    }

    const newBlog = await Blog.create({
      title,
      content,
      category: category || "General",
      image: image || "",
      author: req.user.id
    });

    res.status(201).json({
      message: "Blog created successfully!",
      blog: newBlog
    });

  } catch (error) {
    console.log("Create Blog Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// 4. Update blog
router.put("/:id", protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    if (
      blog.author.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    const { title, content, category, image } = req.body;

    blog.title = title ?? blog.title;
    blog.content = content ?? blog.content;
    blog.category = category ?? blog.category;
    blog.image = image ?? blog.image;

    await blog.save();

    res.status(200).json({
      message: "Blog updated successfully!",
      blog
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5. Like / Unlike blog
router.put("/:id/like", protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    const userId = req.user.id;

    const alreadyLiked = blog.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      blog.likes = blog.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      blog.likes.push(userId);
    }

    await blog.save();

    res.status(200).json({
      message: alreadyLiked ? "Like removed" : "Blog liked",
      likes: blog.likes.length
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Delete blog
router.delete("/:id", protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    if (
      blog.author.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      message: "Blog deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export router
module.exports = router;
