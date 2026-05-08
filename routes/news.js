const express = require("express");
const router = express.Router();
const News = require("../models/News");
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

router.get("/", async (req, res) => { const news = await News.find().sort({ createdAt: -1 }); res.json(news); });

// 📢 faqat elonlar



router.get("/:id", async (req, res) => {
    try {
      const news = await News.findById(req.params.id);
      res.json(news);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });


router.post("/", authMiddleware, upload.array("images", 5), async (req, res) => {
    try {
      let imagePaths = [];
  
      // 👇 MUHIM TEKSHIRUV
      if (req.files && req.files.length > 0) {
        imagePaths = req.files.map(file => `/uploads/${file.filename}`);
      }
  
      const news = new News({
        title: req.body.title,
        content: req.body.content,
        images: imagePaths,
      });
  
      await news.save();
      res.json(news);
  
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });


  router.put("/:id",authMiddleware, async (req, res) => {
    try {
      const updated = await News.findByIdAndUpdate(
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

router.delete("/:id",authMiddleware, async (req, res) => {
    try {
      const news = await News.findById(req.params.id);
  
      if (!news) {
        return res.status(404).json({ message: "Topilmadi" });
      }
  
      // rasmlarni ham o‘chiramiz (ixtiyoriy lekin yaxshi amaliyot)
      news.images.forEach((img) => {
        const filePath = path.join(__dirname, "..", img);
  
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
  
      await News.findByIdAndDelete(req.params.id);
  
      res.json({ message: "O‘chirildi" });
  
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

module.exports = router;