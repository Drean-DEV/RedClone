import { Hono } from "@hono/hono";
import { cors } from "@hono/hono/cors";
import sql from "./database/database.js";
import * as authController from "./controllers/authController.js";
import * as communityController from "./controllers/communityController.js";
import * as postController from "./controllers/postController.js";
import * as commentController from "./controllers/commentController.js";
import * as middlewares from "./middlewares.js";

const app = new Hono();

const rawCorsOrigin = Deno.env.get("CORS_ORIGIN") || "*";
const allowedOrigins = rawCorsOrigin === "*"
  ? "*"
  : rawCorsOrigin.split(",").map((origin) => origin.trim()).filter(Boolean);

app.use(
  "/*",
  cors({
    origin: allowedOrigins,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((err, c) => {
  console.error("Unhandled server error:", err);
  return c.json({ error: "Internal server error" }, 500);
});

app.get("/api/health", async (c) => {
  try {
    await sql`SELECT 1`;
    return c.json({ status: "ok" }, 200);
  } catch {
    return c.json({ status: "error", error: "Database unavailable" }, 503);
  }
});

// Authentication
app.post("/api/auth/register", authController.register);
app.post("/api/auth/login", authController.login);
app.get("/api/auth/me", middlewares.authenticate, authController.me);

// Homepage feed
app.get(
  "/api/homepage",
  middlewares.optionalAuthenticate,
  postController.getHomepage,
);

// Communities
app.get("/api/communities", communityController.readAll);
app.get("/api/communities/:communityId", communityController.readOne);
app.post(
  "/api/communities",
  middlewares.authenticate,
  communityController.create,
);
app.delete(
  "/api/communities/:communityId",
  middlewares.authenticate,
  communityController.deleteById,
);

// Posts
app.get(
  "/api/communities/:communityId/posts",
  middlewares.optionalAuthenticate,
  postController.readAll,
);
app.get(
  "/api/communities/:communityId/posts/:postId",
  middlewares.optionalAuthenticate,
  postController.readOne,
);
app.post(
  "/api/communities/:communityId/posts",
  middlewares.authenticate,
  postController.create,
);
app.delete(
  "/api/communities/:communityId/posts/:postId",
  middlewares.authenticate,
  postController.deleteById,
);
app.post(
  "/api/communities/:communityId/posts/:postId/upvote",
  middlewares.authenticate,
  postController.upvote,
);
app.post(
  "/api/communities/:communityId/posts/:postId/downvote",
  middlewares.authenticate,
  postController.downvote,
);

// Comments
app.get(
  "/api/communities/:communityId/posts/:postId/comments",
  middlewares.optionalAuthenticate,
  commentController.findAll,
);
app.post(
  "/api/communities/:communityId/posts/:postId/comments",
  middlewares.authenticate,
  commentController.create,
);
app.delete(
  "/api/communities/:communityId/posts/:postId/comments/:commentId",
  middlewares.authenticate,
  commentController.deleteById,
);
app.post(
  "/api/communities/:communityId/posts/:postId/comments/:commentId/upvote",
  middlewares.authenticate,
  commentController.upvote,
);
app.post(
  "/api/communities/:communityId/posts/:postId/comments/:commentId/downvote",
  middlewares.authenticate,
  commentController.downvote,
);

export default app;
