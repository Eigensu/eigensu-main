import { initBotId } from "botid/client/core";

// Vercel BotID: attaches an invisible challenge to the site's own form and AI
// requests, so the server can refuse scripted calls (see checkBotId() in each
// route). Every route listed here must call checkBotId(), and vice versa.
initBotId({
  protect: [
    { path: "/api/requests", method: "POST" },
    { path: "/api/requests/upload", method: "POST" },
    { path: "/api/refine", method: "POST" },
    { path: "/api/careers", method: "POST" },
  ],
});
