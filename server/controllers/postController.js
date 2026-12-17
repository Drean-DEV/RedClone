import * as postRepository from "../repositories/postRepository.js";

export const readAll = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const posts = await postRepository.readAll(communityId, user?.id ?? null);
  return c.json(posts, 200);
};

export const readOne = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const post = await postRepository.readOne(postId, communityId, user?.id ?? null);
  if (!post) {
    return c.json({ error: "Post not found" }, 404);
  }

  return c.json(post, 200);
};

export const create = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!title || !content) {
    return c.json({ error: "Title and content are required" }, 400);
  }
  if (title.length > 200) {
    return c.json({ error: "Title must be 200 characters or fewer" }, 400);
  }
  if (content.length > 10000) {
    return c.json({ error: "Content must be 10,000 characters or fewer" }, 400);
  }

  try {
    const newPost = await postRepository.create(
      user.id,
      communityId,
      title,
      content,
    );
    return c.json(newPost, 201);
  } catch (error) {
    if (error?.code === "23503") {
      return c.json({ error: "Community not found" }, 404);
    }
    console.error("Error creating post:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const deleteById = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const existing = await postRepository.readOne(postId, communityId, user.id);
  if (!existing) {
    return c.json({ error: "Post not found" }, 404);
  }
  if (existing.created_by !== user.id) {
    return c.json({ error: "You can only delete posts you created" }, 403);
  }

  const removedPost = await postRepository.deleteById(
    user.id,
    postId,
    communityId,
  );
  if (!removedPost) {
    return c.json({ error: "Post not found" }, 404);
  }

  return c.json(removedPost, 200);
};

export const upvote = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  try {
    const updatedPost = await postRepository.upvote(
      user.id,
      postId,
      communityId,
    );
    return c.json(updatedPost, 200);
  } catch (error) {
    if (error.message === "Post not found") {
      return c.json({ error: error.message }, 404);
    }
    console.error("Error upvoting post:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const downvote = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  try {
    const updatedPost = await postRepository.downvote(
      user.id,
      postId,
      communityId,
    );
    return c.json(updatedPost, 200);
  } catch (error) {
    if (error.message === "Post not found") {
      return c.json({ error: error.message }, 404);
    }
    console.error("Error downvoting post:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const getHomepage = async (c) => {
  const user = c.get("user");
  try {
    const posts = await postRepository.getHomepagePosts(user?.id ?? null);
    return c.json(posts, 200);
  } catch (error) {
    console.error("Error fetching homepage posts:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};
