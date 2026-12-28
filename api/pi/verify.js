"use strict";

/**
 * RoadWise Rwanda — Pi Network Mainnet identity verification.
 * Accepts a Pi access token from the browser and validates it with Pi's
 * official /v2/me endpoint. Tokens are never stored or logged.
 */
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      verified: false,
      message: "Method not allowed."
    });
  }

  const authorization = req.headers && req.headers.authorization;
  const match = typeof authorization === "string"
    ? authorization.match(/^Bearer\s+(.+)$/i)
    : null;
  const accessToken = match ? match[1].trim() : "";

  if (accessToken.length < 20 || accessToken.length > 4096) {
    return res.status(401).json({
      verified: false,
      message: "A valid Pi sign-in token is required."
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    let upstream;
    try {
      upstream = await fetch("https://api.minepi.com/v2/me", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Accept": "application/json"
        },
        cache: "no-store",
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    if (!upstream.ok) {
      return res.status(401).json({
        verified: false,
        message: "Pi could not verify this account. Please sign in again."
      });
    }

    const profile = await upstream.json();
    if (!profile || typeof profile.uid !== "string" || !profile.uid) {
      return res.status(502).json({
        verified: false,
        message: "Pi returned an unexpected verification response."
      });
    }

    return res.status(200).json({
      verified: true,
      user: {
        uid: profile.uid,
        username: typeof profile.username === "string"
          ? profile.username
          : ""
      }
    });
  } catch (_) {
    return res.status(502).json({
      verified: false,
      message: "Pi verification is temporarily unavailable. Please try again."
    });
  }
};
