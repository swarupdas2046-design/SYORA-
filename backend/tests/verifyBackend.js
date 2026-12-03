import "dotenv/config";
import http from "http";
import mongoose from "mongoose";
import app from "../src/app.js";
import redis from "../src/config/cache.js";
import authModel from "../src/models/auth.model.js";
import Favorite from "../src/models/favorite.model.js";
import UserFeedback from "../src/models/feedback.model.js";
import ListeningSession from "../src/models/listeningSession.model.js";
import MoodEntry from "../src/models/moodEntry.model.js";
import UserPreference from "../src/models/preference.model.js";

const assert = (cond, msg) => {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
};

/**
 * End-to-end integration test verifying:
 * - Auth registration, cookie issuance, protected endpoints, logout blacklisting
 * - Real Jamendo API v3.0 search, normalization, attribution, and secret safety
 * - Rule-based recommendation engine, MoodShift, Vibe Intensity, Why This Song
 * - Favorites, Like/Skip feedback, Mood entries, Listening sessions, Vibe Journal
 */
const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  let cookieHeader = "";
  const testEmail = `syora_verify_${Date.now()}@example.com`;
  let createdUserId = null;

  try {
    // 1. Health check & single-server SPA serving checks
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthJson = await healthRes.json();
    assert(
      healthRes.status === 200 && healthJson.jamendoConfigured === true,
      "Health endpoint failed"
    );

    const rootUrl = `http://127.0.0.1:${port}`;
    const [homeHtmlRes, docsHtmlRes, faviconRes, missingApiRes] = await Promise.all([
      fetch(`${rootUrl}/`),
      fetch(`${rootUrl}/docs`),
      fetch(`${rootUrl}/favicon.ico`),
      fetch(`${baseUrl}/nonexistent-route`),
    ]);
    const homeHtml = await homeHtmlRes.text();
    const docsHtml = await docsHtmlRes.text();
    const missingApiJson = await missingApiRes.json();
    assert(homeHtmlRes.status === 200 && homeHtml.includes("SYORA"), "SPA root index.html failed");
    assert(docsHtmlRes.status === 200 && docsHtml.includes("SYORA"), "SPA /docs fallback failed");
    assert(faviconRes.status === 200, "Favicon serving from backend/public failed");
    assert(missingApiRes.status === 404 && missingApiJson.error === "API endpoint not found", "Unknown /api route should return 404 JSON");

    // Verify Vite module JS & CSS assets load with status 200 even when browser sends same-origin Origin header
    const jsMatch = homeHtml.match(/src="(\/assets\/[^"]+\.js)"/);
    const cssMatch = homeHtml.match(/href="(\/assets\/[^"]+\.css)"/);
    assert(jsMatch && cssMatch, "Could not find built asset links in index.html");
    const [jsAssetRes, cssAssetRes] = await Promise.all([
      fetch(`${rootUrl}${jsMatch[1]}`, { headers: { Origin: rootUrl } }),
      fetch(`${rootUrl}${cssMatch[1]}`, { headers: { Origin: rootUrl } }),
    ]);
    assert(jsAssetRes.status === 200, `JS asset failed with ${jsAssetRes.status}`);
    assert(cssAssetRes.status === 200, `CSS asset failed with ${cssAssetRes.status}`);

    // 2. Protected route guard check
    const unauthRes = await fetch(`${baseUrl}/music/trending`);
    assert(
      unauthRes.status === 401,
      `Expected 401 for unauthenticated music call, got ${unauthRes.status}`
    );

    // 3. Register new test user
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `Syora Verify ${Date.now()}`,
        email: testEmail,
        password: "Password123!",
      }),
    });
    const regJson = await regRes.json();
    assert(
      regRes.status === 201 && regJson.data?.id,
      `Register failed: ${JSON.stringify(regJson)}`
    );
    createdUserId = regJson.data.id;
    const rawSetCookie = regRes.headers.get("set-cookie");
    assert(rawSetCookie && rawSetCookie.includes("token="), "Missing auth cookie");
    cookieHeader = rawSetCookie.split(";")[0];

    // 4. Preferences update (Personal Music DNA)
    const prefRes = await fetch(`${baseUrl}/preferences`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({
        preferredLanguages: ["en"],
        favoriteGenres: ["ambient", "electronic"],
        preferredStyles: ["instrumental"],
        energyLevel: 45,
        onboardingCompleted: true,
      }),
    });
    const prefJson = await prefRes.json();
    assert(
      prefRes.status === 200 &&
        prefJson.data?.favoriteGenres?.includes("ambient"),
      "Preferences update failed"
    );

    // 5. Real Jamendo Search & Attribution verification
    const searchRes = await fetch(`${baseUrl}/music/search?q=piano&limit=5`, {
      headers: { Cookie: cookieHeader },
    });
    const searchJson = await searchRes.json();
    const searchTracks = searchJson.data?.tracks || [];
    assert(
      searchRes.status === 200 && searchTracks.length > 0,
      "Jamendo search returned no tracks"
    );
    const firstTrack = searchTracks[0];
    assert(firstTrack.provider === "jamendo", "Provider should be jamendo");
    assert(
      firstTrack.streamingUrl && !firstTrack.streamingUrl.includes("download"),
      "Must use stream URL, not download"
    );
    assert(
      firstTrack.providerTrackUrl && firstTrack.licenseUrl,
      "Attribution URLs must be present"
    );
    assert(
      !JSON.stringify(searchJson).includes(process.env.JAMENDO_CLIENT_ID),
      "LEAK: JAMENDO_CLIENT_ID found in API response!"
    );

    // 6. Recommendation Engine + MoodShift + Vibe Intensity
    const recRes = await fetch(
      `${baseUrl}/music/recommendations?mood=calm&shiftDirection=energetic&vibeIntensity=75&limit=6`,
      { headers: { Cookie: cookieHeader } }
    );
    const recJson = await recRes.json();
    const recTracks = recJson.data?.tracks || [];
    assert(
      recRes.status === 200 && recTracks.length > 0,
      "Recommendations returned empty"
    );
    assert(
      recTracks[0].whyThisSong?.summary &&
        Array.isArray(recTracks[0].whyThisSong?.factors),
      "Missing Why This Song factors"
    );
    assert(
      recJson.data?.vibeIntensity?.label === "Energetic",
      "Vibe Intensity heuristic mismatch"
    );

    // 7. Surprise Me & Playlists
    const [surpriseRes, playlistsRes] = await Promise.all([
      fetch(`${baseUrl}/music/surprise`, { headers: { Cookie: cookieHeader } }),
      fetch(`${baseUrl}/music/playlists`, { headers: { Cookie: cookieHeader } }),
    ]);
    const surpriseJson = await surpriseRes.json();
    const playlistsJson = await playlistsRes.json();
    assert(
      surpriseRes.status === 200 && surpriseJson.data?.track?.providerTrackId,
      "Surprise Me failed"
    );
    assert(
      playlistsRes.status === 200 && playlistsJson.data?.playlists?.length === 5,
      "Mood-based playlists count mismatch"
    );

    // 8. Favorites + Feedback + Mood Entry + Session Recap + Vibe Journal
    const favAddRes = await fetch(`${baseUrl}/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({
        providerTrackId: firstTrack.providerTrackId,
        artistName: firstTrack.artist,
        moodTag: "calm",
      }),
    });
    assert(favAddRes.status === 201, "Add favorite failed");

    const favListRes = await fetch(`${baseUrl}/favorites`, {
      headers: { Cookie: cookieHeader },
    });
    const favListJson = await favListRes.json();
    assert(
      favListJson.data?.tracks?.some(
        (t) => t.providerTrackId === firstTrack.providerTrackId
      ),
      "Live favorite resolution failed"
    );

    const [fbLike, fbSkip] = await Promise.all([
      fetch(`${baseUrl}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookieHeader },
        body: JSON.stringify({
          providerTrackId: firstTrack.providerTrackId,
          action: "like",
          moodContext: "calm",
        }),
      }),
      fetch(`${baseUrl}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookieHeader },
        body: JSON.stringify({
          providerTrackId: firstTrack.providerTrackId,
          action: "skip",
          moodContext: "calm",
        }),
      }),
    ]);
    assert(fbLike.status === 201 && fbSkip.status === 201, "Feedback failed");

    const moodRes = await fetch(`${baseUrl}/journal/mood`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({
        predictedExpression: "happy",
        confirmedMood: "calm",
        source: "camera",
        shiftDirection: "match",
        vibeIntensity: 45,
      }),
    });
    assert(moodRes.status === 201, "Log mood entry failed");

    const playRes = await fetch(`${baseUrl}/journal/sessions/play`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({
        providerTrackId: firstTrack.providerTrackId,
        title: firstTrack.title,
        artist: firstTrack.artist,
        genreTags: firstTrack.genreTags,
        durationSeconds: firstTrack.duration,
        confirmedMood: "calm",
      }),
    });
    assert(playRes.status === 200, "Record play failed");

    const endRes = await fetch(`${baseUrl}/journal/sessions/end`, {
      method: "POST",
      headers: { Cookie: cookieHeader },
    });
    const endJson = await endRes.json();
    assert(
      endRes.status === 200 && endJson.data?.recap?.tracksPlayedCount === 1,
      "Session recap failed"
    );

    const journalRes = await fetch(`${baseUrl}/journal?timeframe=week`, {
      headers: { Cookie: cookieHeader },
    });
    const journalJson = await journalRes.json();
    assert(
      journalJson.data?.summary?.totalTracksPlayed === 1,
      "Vibe journal summary mismatch"
    );

    // 9. Logout & verify token is blacklisted
    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookieHeader },
    });
    assert(logoutRes.status === 200, "Logout failed");

    const afterLogoutRes = await fetch(`${baseUrl}/auth/get-me`, {
      headers: { Cookie: cookieHeader },
    });
    assert(
      afterLogoutRes.status === 401,
      `Blacklisted token should fail with 401, got ${afterLogoutRes.status}`
    );

    console.log("ALL END-TO-END BACKEND & JAMENDO TESTS PASSED:", {
      jamendoSearchCount: searchTracks.length,
      recommendationsCount: recTracks.length,
      playlistsCount: playlistsJson.data.playlists.length,
      surpriseTrackTitle: surpriseJson.data.track.title,
      recapTracksPlayed: endJson.data.recap.tracksPlayedCount,
    });
  } finally {
    if (createdUserId) {
      await Promise.all([
        authModel.deleteOne({ _id: createdUserId }),
        UserPreference.deleteMany({ userId: createdUserId }),
        Favorite.deleteMany({ userId: createdUserId }),
        UserFeedback.deleteMany({ userId: createdUserId }),
        MoodEntry.deleteMany({ userId: createdUserId }),
        ListeningSession.deleteMany({ userId: createdUserId }),
      ]);
    }
    server.close();
    await mongoose.disconnect();
    redis.disconnect();
  }
};

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
