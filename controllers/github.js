const axios = require("axios");

const clientID = "Ov23li1qGuiiVJlTBErE";
const clientSecret = "b32bb4e1ebfbd48c9bbfa7097a4950c0bbf6b42c";
const redirectURI = "http://localhost:5173/dashboard/settings?provider=github";

const bitbucketClientID = "hWKjM9ECu8d8NJDuyY";
const bitbucketClientSecret = "fJZa6FaKACdrurpTwfBfJhkAeEgN9LJU";
const bitbucketRedirectURI = "http://localhost:5173/dashboard/settings?provider=bitbucket";




exports.redirectToGitHub = (req, res) => {
  const githubAuthUrl = `https://github.com/login/oauth/authorize`;
  const scope = "repo";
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
    const repoResponse = await axios.get("https://api.github.com/user/repos", {
      headers: {
        Authorization: `token ${accessToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    res.json({ repos: repoResponse.data });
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
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'BranchFetcherApp'
      }
    });

    const branches = response.data.map(branch => ({
      name: branch.name,
      commit: branch.commit.sha
    }));

    return res.json(branches);
  } catch (error) {
    console.error('Failed to fetch branches:', {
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
  const redirectUrl = `${bitbucketAuthUrl}?client_id=${bitbucketClientID}&response_type=code&scope=${scope}&redirect_uri=${encodeURIComponent(bitbucketRedirectURI)}`;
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
 
    const tokenResponse = await axios.post("https://bitbucket.org/site/oauth2/access_token", params, {
      auth: {
        username: bitbucketClientID,
        password: bitbucketClientSecret,
      },
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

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
    const repoResponse = await axios.get("https://api.bitbucket.org/2.0/repositories?role=member", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    res.json({ repos: repoResponse.data.values });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch Bitbucket repositories", message: err.message });
  }
};



exports.fetchBitbucketBranches = async (req, res) => {
  const { token, repoFullName } = req.body;
  const url = `https://api.bitbucket.org/2.0/repositories/${repoFullName}/refs/branches`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`, 
        Accept: 'application/json',
      }
    });

    const branches = response.data.values.map(branch => ({
      name: branch.name,
      commit: branch.target.hash
    }));

    return res.json(branches);
  } catch (error) {
    console.error('Failed to fetch Bitbucket branches:', {
      status: error.response?.status,
      message: error.response?.data?.error?.message || error.message,
    });

    const status = error.response?.status || 500;
    const message = error.response?.data?.error?.message || 'Could not fetch Bitbucket branches';

    return res.status(status).json({ error: message });
  }
};

