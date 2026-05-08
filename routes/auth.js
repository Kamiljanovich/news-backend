const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

const ADMIN_LOGIN = "admin";
const ADMIN_PASSWORD = "12345";
const SECRET = "secretkey";

router.post("/login", (req, res) => {
    const { login, password } = req.body;
  
    console.log(req.body);
  
    if (
      login?.trim() === ADMIN_LOGIN &&
      password?.trim() === ADMIN_PASSWORD
    ) {
      const token = jwt.sign({ login }, SECRET, { expiresIn: "1h" });
      return res.json({ token });
    }
  
    res.status(401).json({ message: "Login yoki parol xato" });
  });


module.exports = router;