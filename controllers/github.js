const axios = require("axios");

const clientID = "Ov23li1qGuiiVJlTBErE";
const clientSecret = "b32bb4e1ebfbd48c9bbfa7097a4950c0bbf6b42c";
const redirectURI = "http://localhost:5173/dashboard/settings?provider=github";

const bitbucketClientID = "hWKjM9ECu8d8NJDuyY";
const bitbucketClientSecret = "fJZa6FaKACdrurpTwfBfJhkAeEgN9LJU";
const bitbucketRedirectURI =
  "http://localhost:5173/dashboard/settings?provider=bitbucket";


  const gitlabRedirectURI =
  "http://localhost:5173/dashboard/settings?provider=gitlab";

const gitlabClientID =
  "aac8e1d4a3757db1910cb84c48f7120011776cc35fbf94ad624ff17a3c924e77";
const gitlabClientSecret =
  "gloas-7c92274cefc67b1ea7a1f897b2ae38e65604a32cfd6db4b4a60859c4a59b115d";

exports.redirectToGitHub = (req, res) => {
  const githubAuthUrl = `https://github.com/login/oauth/authorize`;
  const scope = "repo workflow";
  const redirectUrl = `${githubAuthUrl}?client_id=${clientID}&redirect_uri=${redirectURI}&scope=${scope}`;
  res.redirect(redirectUrl);
};

exports.exchangeCode = async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ error: "Missing code in request body" });
  }
  try {
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: clientID,
        client_secret: clientSecret,
        code,
        redirect_uri: "http://localhost:5173/dashboard/settings",
      },
      {
        headers: { Accept: "application/json" },
      }
    );
    const { access_token, error, error_description } = tokenResponse.data;
    if (error) {
      return res.status(400).json({
        error,
        message: error_description || "GitHub OAuth failed",
      });
    }
    if (!access_token) {
      return res.status(500).json({
        error: "Token missing",
        message: "GitHub did not return an access token",
      });
    }
    res.json({ accessToken: access_token });
  } catch (err) {
    const githubMessage = err.response?.data?.error_description || err.message;
    res.status(err.response?.status || 500).json({
      error: "OAuth exchange failed",
      message: githubMessage,
    });
  }
};

exports.getRepos = async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid access token" });
  }
  const accessToken = authHeader.split(" ")[1];

  try {
    const page1 = await axios.get(
      "https://api.github.com/user/repos?per_page=30&page=1",
      {
        headers: {
          Authorization: `token ${accessToken}`,
          Accept: "application/vnd.github.v3+json",
        },
      }
    );

    const page2 = await axios.get(
      "https://api.github.com/user/repos?per_page=30&page=2",
      {
        headers: {
          Authorization: `token ${accessToken}`,
          Accept: "application/vnd.github.v3+json",
        },
      }
    );
    const repos = [...page1.data, ...page2.data];
    res.json({ repos });
  } catch (err) {
    console.error("GitHub repo fetch error:", err.message);
    res.status(500).json({ error: "Failed to fetch repos" });
  }
};

exports.fetchGitHubBranches = async (req, res) => {
  const { token, repoFullName } = req.body;
  const url = `https://api.github.com/repos/${repoFullName}/branches`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "BranchFetcherApp",
      },
    });
    const branches = response.data.map((branch) => ({
      name: branch.name,
      commit: branch.commit.sha,
    }));

    return res.json(branches);
  } catch (error) {
    console.error("Failed to fetch branches:", {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    });
    res.status(500).json({ error: "Could not fetch GitHub branches" });
  }
};

exports.getRepoTree = async (req, res) => {
  const { owner, repo } = req.params;
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access token missing or invalid" });
  }
  const accessToken = authHeader.split(" ")[1];
  try {
    const repoInfoRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}`,
      {
        headers: {
          Authorization: `token ${accessToken}`,
        },
      }
    );

    const defaultBranch = repoInfoRes.data.default_branch;

    const branchRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/branches/${defaultBranch}`,
      {
        headers: {
          Authorization: `token ${accessToken}`,
        },
      }
    );

    const treeSha = branchRes.data.commit.commit.tree.sha;
    const treeRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`,
      {
        headers: {
          Authorization: `token ${accessToken}`,
        },
      }
    );

    const tree = treeRes.data.tree;

    res.status(200).json({
      success: true,
      tree,
    });
  } catch (err) {
    console.error("Error fetching GitHub repo tree:", err.message);
    res.status(500).json({ error: "Failed to fetch repository structure" });
  }
};

exports.getBlobFromRepo = async (req, res) => {
  const { owner, repo, sha } = req.params;
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access token missing or invalid" });
  }

  const accessToken = authHeader.split(" ")[1];

  try {
    const blobRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/git/blobs/${sha}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    res.json({ content: blobRes.data.content });
  } catch (err) {
    console.error("Error fetching blob:", err.message);
    res.status(500).json({ error: "Failed to fetch file content" });
  }
};

/////// Bitcket integration functions //////

exports.redirectToBitbucket = (req, res) => {
  const bitbucketAuthUrl = `https://bitbucket.org/site/oauth2/authorize`;
  const scope = "repository account";
  const redirectUrl = `${bitbucketAuthUrl}?client_id=${bitbucketClientID}&response_type=code&scope=${scope}&redirect_uri=${encodeURIComponent(
    bitbucketRedirectURI
  )}`;
  res.redirect(redirectUrl);
};

exports.exchangeBitbucketCode = async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: "Missing code" });
  }

  try {
    const params = new URLSearchParams();
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", bitbucketRedirectURI);

    const tokenResponse = await axios.post(
      "https://bitbucket.org/site/oauth2/access_token",
      params,
      {
        auth: {
          username: bitbucketClientID,
          password: bitbucketClientSecret,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    console.log("Token response:", tokenResponse);

    const { access_token } = tokenResponse.data;
    if (!access_token) {
      return res.status(500).json({ error: "Access token not received" });
    }

    res.json({ accessToken: access_token });
  } catch (err) {
    res.status(err.response?.status || 500).json({
      error: "OAuth exchange failed",
      message: err.response?.data?.error_description || err.message,
    });
  }
};

exports.getBitbucketRepos = async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid access token" });
  }
  const accessToken = authHeader.split(" ")[1];
  try {
    const repoResponse = await axios.get(
      "https://api.bitbucket.org/2.0/repositories?role=member",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    res.json({ repos: repoResponse.data.values });
  } catch (err) {
    res.status(500).json({
      error: "Failed to fetch Bitbucket repositories",
      message: err.message,
    });
  }
};

exports.fetchBitbucketBranches = async (req, res) => {
  const { token, repoFullName } = req.body;
  const url = `https://api.bitbucket.org/2.0/repositories/${repoFullName}/refs/branches`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    const branches = response.data.values.map((branch) => ({
      name: branch.name,
      commit: branch.target.hash,
    }));

    return res.json(branches);
  } catch (error) {
    console.error("Failed to fetch Bitbucket branches:", {
      status: error.response?.status,
      message: error.response?.data?.error?.message || error.message,
    });

    const status = error.response?.status || 500;
    const message =
      error.response?.data?.error?.message ||
      "Could not fetch Bitbucket branches";

    return res.status(status).json({ error: message });
  }
};

// GitHub Webhook Handler
exports.handleGithubWebhook = async (req, res) => {
  try {
    const event = req.headers["x-github-event"];
    let data = req.body;

    if (typeof data.payload === "string") {
      data = JSON.parse(data.payload);
    }

    const repoOwner = data.repository?.owner?.login;
    const repoName = data.repository?.name;
    return res.status(200).json({ message: "Webhook processed successfully" });
  } catch (error) {
    console.error("❌ Error handling GitHub webhook:", {
      message: error.message,
      stack: error.stack,
    });

    return res.status(500).json({ error: "Failed to process webhook" });
  }
};

// Gitlab

exports.redirectToGitLab = (req, res) => {
  const gitlabAuthUrl = "https://gitlab.com/oauth/authorize";
  const scope = "read_api read_user read_repository";
  const redirectUrl = `${gitlabAuthUrl}?client_id=${gitlabClientID}&redirect_uri=${gitlabRedirectURI}&response_type=code&scope=${scope}`;
  res.redirect(redirectUrl);
};

exports.exchangeGitLabCode = async (req, res) => {
  const { code } = req.body;
  try {
    const tokenResponse = await axios.post("https://gitlab.com/oauth/token", {
      client_id: gitlabClientID,
      client_secret: gitlabClientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: gitlabRedirectURI,
    });
    res.json({ accessToken: tokenResponse.data.access_token });
  } catch (err) {
    res
      .status(500)
      .json({ error: "GitLab OAuth failed", message: err.message });
  }
};

exports.getGitLabProjects = async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid token" });
  }
  const accessToken = authHeader.split(" ")[1];

  try {
    const projects = await axios.get(
      "https://gitlab.com/api/v4/projects?membership=true",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    res.json({ projects: projects.data });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch GitLab projects" });
  }
};
