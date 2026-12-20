
const YOUTUBE_API_URL = "https://www.googleapis.com/youtube/v3/videos";

exports.handler = async function (event) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers,
      body: ""
    };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        error: { message: "শুধু GET অনুরোধ গ্রহণযোগ্য।" }
      })
    };
  }

  const videoId = String(
    event.queryStringParameters?.videoId || ""
  ).trim();

  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: { message: "সঠিক YouTube ভিডিও আইডি পাওয়া যায়নি।" }
      })
    };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: {
          message: "Netlify-তে YOUTUBE_API_KEY সেট করা নেই।"
        }
      })
    };
  }

  try {
    const url = new URL(YOUTUBE_API_URL);

    url.searchParams.set("part", "snippet,contentDetails");
    url.searchParams.set("id", videoId);
    url.searchParams.set("key", apiKey);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json"
      }
    });

    const raw = await response.text();
    let data = {};

    try {
      data = raw ? JSON.parse(raw) : {};
    } catch (error) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({
          error: {
            message: "YouTube API থেকে সঠিক তথ্য পাওয়া যায়নি।"
          }
        })
      };
    }

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: {
            message:
              data?.error?.message ||
              "YouTube থেকে ভিডিওর তথ্য পাওয়া যায়নি।"
          }
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };

  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({
        error: {
          message: "YouTube সার্ভারের সঙ্গে সংযোগ করা যায়নি।"
        }
      })
    };
  }
};
