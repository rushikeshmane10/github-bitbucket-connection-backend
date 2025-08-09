const express = require("express");
const { insertRepoData } = require("../controllers/pastscanData");
const router = express.Router();



router.post("/insertRepo", insertRepoData);


module.exports = router;
