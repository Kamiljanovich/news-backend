const express = require("express");
const router = express.Router();
const Elon = require("../models/Elon");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const authMiddleware = require("../middleware/authMiddleware");

// multer config
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + Math.random() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// 🔹 GET all elonlar
router.get("/", async (req, res) => {
  const elonlar = await Elon.find().sort({ createdAt: -1 });
  res.json(elonlar);
});

// 🔹 GET single elon
router.get("/:id", async (req, res) => {
  try {
    const elon = await Elon.findById(req.params.id);
    res.json(elon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 ADD elon
router.post("/", authMiddleware, upload.array("images", 5), async (req, res) => {
  try {
    let imagePaths = [];

    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map(file => `/uploads/${file.filename}`);
    }

    const elon = new Elon({
      title: req.body.title,
      content: req.body.content,
      images: imagePaths,
    });

    await elon.save();
    res.json(elon);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 UPDATE elon
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updated = await Elon.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        content: req.body.content
      },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔹 DELETE elon
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const elon = await Elon.findById(req.params.id);

    if (!elon) {
      return res.status(404).json({ message: "Topilmadi" });
    }

    elon.images.forEach((img) => {
      const filePath = path.join(__dirname, "..", img);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    await Elon.findByIdAndDelete(req.params.id);

    res.json({ message: "O‘chirildi" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;