const { supabase } = require("../supabaseClient");

const loginWithEmail = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    const user = data.user;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    if (!profile) {
      const { error: insertError } = await supabase.from("profiles").insert([
        {
          id: user.id,
          full_name: user.email,
        },
      ]);
      if (insertError) {
        return res
          .status(500)
          .json({ error: "Login successful, but profile creation failed." });
      }
    }

    return res.status(200).json({
      user: data.user,
      session: data.session,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const insertGithubToken = async (req, res) => {
  try {
    const { user_id, github_access_token } = req.body;
    if (!user_id || !github_access_token) {
      return res.status(400).json({ error: "Missing user_id or github_access_token" });
    }
    const { error } = await supabase
      .from("profiles")
      .update({ github_access_token })
      .eq("id", user_id);

    console.log(error);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({ message: "GitHub access token saved successfully" });
  } catch (err) {
    console.error("Unexpected error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};


module.exports = {
  loginWithEmail,
  insertGithubToken
};
