const express = require("express");
const router = express.Router();
const { supabase } = require("../supabaseClient");

const github_login = require("./github");
const bitBucket_login = require("./bitBucket");
const authRoutes = require("./login");
const insertRepoData = require("./pastScan");
const instaPlaceId = require("./instaPlaceId");
const gitLab_login = require("./gitLab");

router.use("/github", github_login);
router.use("/bitBucket", bitBucket_login);
router.use("/gitLab", gitLab_login);
router.use("/", authRoutes);
router.use("/", insertRepoData);
router.use("/insta", instaPlaceId);

module.exports = router;
