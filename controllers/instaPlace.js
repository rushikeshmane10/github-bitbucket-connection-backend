const axios = require("axios");

exports.getHashtagPostCount = async (req, res) => {
  const accessToken =
    "EAAUjSofDVPIBO1ZADGgwqcbLWSh5dhNvm19y0ZB1nAYEPRbaopP1avyXc31xzzrYJZCawlj73Fv71JHZAINTt5Nq2RuMxja45sknQbG08FbGNuPTTVVQfrD5ewh4GTWjupqZBw9ObWZBjYyaqDAfyHKhIjVDZAAse1uPAyK5JHdkzCviEACDZCgJkCjOOgEnHExisOWvnjtkT5GPHOUZD"; // Replace with valid Instagram Graph API access token
  const userId = "17841467062613337";
  const hashtag = "#MarineDrive";
  try {
    const hashtags = [hashtag, "MarineDrive", "MarineDriveBombay"];
    let hashtagId = null;
    for (const tag of hashtags) {
      const url = `https://graph.facebook.com/v21.0/ig_hashtag_search?user_id=${userId}&q=${encodeURIComponent(
        tag
      )}&access_token=${accessToken}`;
      const response = await axios.get(url);
      hashtagId = response.data.data[0]?.id;
      console.log(hashtagId, "@@@@@@@@@@@@@@@@@@@@@@@@@@@@");
      if (hashtagId) break;
    }

    const mediaUrl = `https://graph.facebook.com/v21.0/${hashtagId}/recent_media?user_id=${userId}&fields=id&access_token=${accessToken}`;
    const mediaResponse = await axios.get(mediaUrl);
    const postCount = mediaResponse.data.data.length;

    res.json({
      placeName,
      hashtag,
      postCount,
    });
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);
    res.status(err.response?.status || 500).json({
      error: "Failed to fetch hashtag data",
      message: err.response?.data?.error?.message || err.message,
    });
  }
};
