const express = require("express");
const router = express.Router();
const { loginWithEmail, insertGithubToken } = require("../controllers/authController");


router.post("/login", loginWithEmail);
router.post("/insertToken", insertGithubToken);

module.exports = router;
