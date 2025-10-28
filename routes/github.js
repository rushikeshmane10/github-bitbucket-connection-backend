const express = require("express");
const router = express.Router();
const {
  redirectToGitHub,
  handleGitHubCallback,
  githubExchangeCode,
  getRepoTree,
  getBlobFromRepo,
  exchangeCode,
  getRepos,
  fetchGitHubBranches,
  handleGithubWebhook
} = require("../controllers/github");


router.get("/connect/github", redirectToGitHub);
router.post("/exchange-code", exchangeCode);
router.post("/get-repoData", getRepos);
router.post("/get-branches", fetchGitHubBranches);
router.get("/repo-tree/:owner/:repo", getRepoTree);
router.get("/blob/:owner/:repo/:sha", getBlobFromRepo);
router.post("/github-webhook", handleGithubWebhook);

module.exports = router;
