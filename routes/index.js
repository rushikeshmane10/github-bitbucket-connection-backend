const express = require("express");
const router = express.Router();
const { supabase } = require("../supabaseClient");

const github_login = require("./github");
const bitBucket_login = require("./bitBucket");
const authRoutes = require("./login");
const insertRepoData = require("./pastScan");

router.use("/github", github_login);
router.use("/bitBucket", bitBucket_login);
router.use("/", authRoutes);
router.use("/", insertRepoData);

module.exports = router;
