const { supabase } = require("../supabaseClient");

const insertRepoData = async (req, res) => {
  try {
    const { repo_id, user_id, repo_url } = req.body;

  
    if (!repo_id || !user_id ) {
      return res.status(400).json({ error: "Missing repo_id, user_id or status" });
    }

   

    const { data, error } = await supabase
      .from("past_scan")
      .insert([{ repo_id, user_id ,repo_url}]);



    if (error) {
      console.error("Supabase Insert Error:", error);
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({ message: "Repo data inserted successfully", data });
  } catch (err) {
    console.error("Server Error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = { insertRepoData };
