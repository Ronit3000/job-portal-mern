const express = require("express");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

/**
 * LinkedIn API Profile Import (Advanced Add-on)
 * ------------------------------------------------
 * Setup required before this works:
 * 1. Create an app at https://www.linkedin.com/developers/apps
 * 2. Add "Sign In with LinkedIn using OpenID Connect" product to the app
 * 3. Set the redirect URL in the LinkedIn app to match LINKEDIN_REDIRECT_URI in .env
 * 4. Fill LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET / LINKEDIN_REDIRECT_URI in backend/.env
 *
 * Flow:
 * GET  /api/linkedin/auth-url   -> frontend redirects user's browser to this LinkedIn URL
 * GET  /api/linkedin/callback   -> LinkedIn redirects back here with a ?code=...&state=<jwt>
 *                                   we exchange the code for a token, fetch the profile,
 *                                   save it on the logged-in candidate's account, then
 *                                   redirect back to the frontend dashboard.
 */

// @route GET /api/linkedin/auth-url (protected - candidate must be logged in)
// Returns the LinkedIn authorization URL. We pass the user's JWT as "state" so we know
// who to attach the profile to when LinkedIn redirects back to our callback.
router.get("/auth-url", protect, (req, res) => {
  const state = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: "10m" });

  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.LINKEDIN_CLIENT_ID,
    redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
    scope: "openid profile email",
    state,
  });

  res.json({ url: `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}` });
});

// @route GET /api/linkedin/callback (public - LinkedIn redirects here)
router.get("/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    if (!code || !state) return res.status(400).send("Missing code or state from LinkedIn");

    const decoded = jwt.verify(state, process.env.JWT_SECRET);

    // Exchange authorization code for an access token
    const tokenRes = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const accessToken = tokenRes.data.access_token;

    // Fetch basic profile info (OpenID Connect userinfo endpoint)
    const profileRes = await axios.get("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const profile = profileRes.data; // { sub, name, given_name, family_name, email, picture, ... }

    await User.findByIdAndUpdate(decoded.id, {
      linkedinId: profile.sub,
      linkedinProfile: profile,
      name: profile.name || undefined,
    });

    res.redirect(`${process.env.FRONTEND_URL}/candidate-dashboard?linkedin=success`);
  } catch (err) {
    console.error("LinkedIn import error:", err.response?.data || err.message);
    res.redirect(`${process.env.FRONTEND_URL}/candidate-dashboard?linkedin=error`);
  }
});

module.exports = router;
