
const express = require("express");
const { getHashtagPostCount } = require("../controllers/instaPlace");
const router = express.Router();


router.get("/instaPlaceId", getHashtagPostCount);



module.exports = router;