const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


const newsRoutes = require("./routes/news");
const authRoutes = require("./routes/auth");
const messageRoutes = require("./routes/message");
const elonRoutes = require("./routes/elon");

const app = express();

// middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// MongoDB ulanish
mongoose.connect("mongodb://127.0.0.1:27017/newsdb")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// routes
app.use("/api/news", newsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/elon", elonRoutes);


// server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});