const express = require("express");
const { redirectToBitbucket, exchangeBitbucketCode, getBitbucketRepos, fetchBitbucketBranches } = require("../controllers/github");
const router = express.Router();

router.get("/connect/bitBucket", redirectToBitbucket);
router.post("/exchange-code", exchangeBitbucketCode);
router.post("/get-repoData", getBitbucketRepos);
router.post("/get-branches", fetchBitbucketBranches);

module.exports = router;
