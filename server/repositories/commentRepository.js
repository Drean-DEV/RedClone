import sql from "../database/database.js";

const findOne = async (commentId, postId, communityId, userId = null) => {
  const result = await sql`
    SELECT
      p.*,
      u.email AS author_email,
      COALESCE(v.upvotes, 0)::int AS upvotes,
      COALESCE(v.downvotes, 0)::int AS downvotes,
      uv.vote AS user_vote
    FROM posts p
    LEFT JOIN users u ON p.created_by = u.id
    LEFT JOIN (
      SELECT
        post_id,
        COUNT(*) FILTER (WHERE vote = 'upvote') AS upvotes,
        COUNT(*) FILTER (WHERE vote = 'downvote') AS downvotes
      FROM votes
      WHERE post_id = ${commentId}
      GROUP BY post_id
    ) v ON p.id = v.post_id
    LEFT JOIN votes uv
      ON p.id = uv.post_id
      AND ${userId}::int IS NOT NULL
      AND uv.user_id = ${userId}::int
    WHERE p.id = ${commentId}
      AND p.parent_post_id = ${postId}
      AND p.community_id = ${communityId};
  `;

  return result[0] || null;
};

const findAll = async (postId, communityId, userId = null) => {
  return await sql`
    SELECT
      p.*,
      u.email AS author_email,
      COALESCE(v.upvotes, 0)::int AS upvotes,
      COALESCE(v.downvotes, 0)::int AS downvotes,
      uv.vote AS user_vote
    FROM posts p
    LEFT JOIN users u ON p.created_by = u.id
    LEFT JOIN (
      SELECT
        post_id,
        COUNT(*) FILTER (WHERE vote = 'upvote') AS upvotes,
        COUNT(*) FILTER (WHERE vote = 'downvote') AS downvotes
      FROM votes
      GROUP BY post_id
    ) v ON p.id = v.post_id
    LEFT JOIN votes uv
      ON p.id = uv.post_id
      AND ${userId}::int IS NOT NULL
      AND uv.user_id = ${userId}::int
    WHERE p.community_id = ${communityId}
      AND p.parent_post_id = ${postId}
    ORDER BY p.created_at ASC, p.id ASC;
  `;
};

const create = async (userId, postId, communityId, content) => {
  const postCheck = await sql`
    SELECT id FROM posts
    WHERE id = ${postId}
      AND community_id = ${communityId}
      AND parent_post_id IS NULL;
  `;

  if (postCheck.length === 0) {
    throw new Error("Post not found");
  }

  const result = await sql`
    INSERT INTO posts (content, title, community_id, parent_post_id, created_by)
    VALUES (${content}, NULL, ${communityId}, ${postId}, ${userId})
    RETURNING id;
  `;

  return findOne(result[0].id, postId, communityId, userId);
};

const deleteById = async (userId, commentId, postId, communityId) => {
  const result = await sql`
    DELETE FROM posts
    WHERE id = ${commentId}
      AND parent_post_id = ${postId}
      AND community_id = ${communityId}
      AND created_by = ${userId}
    RETURNING *;
  `;

  return result[0] || null;
};

const castVote = async (userId, commentId, postId, communityId, voteType) => {
  const commentCheck = await sql`
    SELECT id FROM posts
    WHERE id = ${commentId}
      AND parent_post_id = ${postId}
      AND community_id = ${communityId};
  `;

  if (commentCheck.length === 0) {
    throw new Error("Comment not found");
  }

  const existing = await sql`
    SELECT vote FROM votes
    WHERE user_id = ${userId} AND post_id = ${commentId};
  `;

  if (existing.length > 0 && existing[0].vote === voteType) {
    await sql`
      DELETE FROM votes
      WHERE user_id = ${userId} AND post_id = ${commentId};
    `;
  } else {
    await sql`
      INSERT INTO votes (user_id, post_id, vote)
      VALUES (${userId}, ${commentId}, ${voteType})
      ON CONFLICT (user_id, post_id)
      DO UPDATE SET vote = ${voteType};
    `;
  }

  return findOne(commentId, postId, communityId, userId);
};

export const upvote = (userId, commentId, postId, communityId) =>
  castVote(userId, commentId, postId, communityId, "upvote");

export const downvote = (userId, commentId, postId, communityId) =>
  castVote(userId, commentId, postId, communityId, "downvote");

export { create, deleteById, findAll, findOne };
