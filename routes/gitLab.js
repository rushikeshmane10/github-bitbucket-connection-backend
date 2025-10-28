const express = require("express");
const { redirectToGitLab, exchangeGitLabCode, getGitLabProjects } = require("../controllers/github");
const router = express.Router();


router.get("/connect/gitLab", redirectToGitLab);
router.post("/exchange-code", exchangeGitLabCode);
router.post("/get-repoData", getGitLabProjects);

module.exports = router;
