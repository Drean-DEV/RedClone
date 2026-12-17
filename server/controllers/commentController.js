import * as commentRepository from "../repositories/commentRepository.js";

const findAll = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const comments = await commentRepository.findAll(
    postId,
    communityId,
    user?.id ?? null,
  );
  return c.json(comments, 200);
};

const create = async (c) => {
  const user = c.get("user");
  const postId = Number(c.req.param("postId"));
  const communityId = Number(c.req.param("communityId"));

  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) {
    return c.json({ error: "Comment content is required" }, 400);
  }
  if (content.length > 5000) {
    return c.json({ error: "Comment must be 5,000 characters or fewer" }, 400);
  }

  try {
    const newComment = await commentRepository.create(
      user.id,
      postId,
      communityId,
      content,
    );
    return c.json(newComment, 201);
  } catch (error) {
    if (error.message === "Post not found") {
      return c.json({ error: error.message }, 404);
    }
    console.error("Error creating comment:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

const deleteById = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  const postId = Number(c.req.param("postId"));
  const commentId = Number(c.req.param("commentId"));

  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }
  if (!Number.isInteger(postId) || postId <= 0) {
    return c.json({ error: "Invalid post id" }, 400);
  }
  if (!Number.isInteger(commentId) || commentId <= 0) {
    return c.json({ error: "Invalid comment id" }, 400);
  }

  const existing = await commentRepository.findOne(
    commentId,
    postId,
    communityId,
    user.id,
  );
  if (!existing) {
    return c.json({ error: "Comment not found" }, 404);
  }
  if (existing.created_by !== user.id) {
    return c.json({ error: "You can only delete comments you created" }, 403);
  }

  const deleted = await commentRepository.deleteById(
    user.id,
    commentId,
    postId,
    communityId,
  );
  if (!deleted) {
    return c.json({ error: "Comment not found" }, 404);
  }

  return c.json(deleted, 200);
};

export const upvote = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  const postId = Number(c.req.param("postId"));
  const commentId = Number(c.req.param("commentId"));

  if (
    !Number.isInteger(communityId) || communityId <= 0 ||
    !Number.isInteger(postId) || postId <= 0 ||
    !Number.isInteger(commentId) || commentId <= 0
  ) {
    return c.json({ error: "Invalid resource id" }, 400);
  }

  try {
    const updatedComment = await commentRepository.upvote(
      user.id,
      commentId,
      postId,
      communityId,
    );
    return c.json(updatedComment, 200);
  } catch (error) {
    if (error.message === "Comment not found") {
      return c.json({ error: error.message }, 404);
    }
    console.error("Error upvoting comment:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const downvote = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  const postId = Number(c.req.param("postId"));
  const commentId = Number(c.req.param("commentId"));

  if (
    !Number.isInteger(communityId) || communityId <= 0 ||
    !Number.isInteger(postId) || postId <= 0 ||
    !Number.isInteger(commentId) || commentId <= 0
  ) {
    return c.json({ error: "Invalid resource id" }, 400);
  }

  try {
    const updatedComment = await commentRepository.downvote(
      user.id,
      commentId,
      postId,
      communityId,
    );
    return c.json(updatedComment, 200);
  } catch (error) {
    if (error.message === "Comment not found") {
      return c.json({ error: error.message }, 404);
    }
    console.error("Error downvoting comment:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export { create, deleteById, findAll };
