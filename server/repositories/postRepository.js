import sql from "../database/database.js";

const readAll = async (communityId, userId = null) => {
  return await sql`
    SELECT
      p.*,
      u.email AS author_email,
      com.name AS community_name,
      COALESCE(v.upvotes, 0)::int AS upvotes,
      COALESCE(v.downvotes, 0)::int AS downvotes,
      COALESCE(c.comments_count, 0)::int AS comments,
      uv.vote AS user_vote
    FROM posts p
    LEFT JOIN users u ON p.created_by = u.id
    LEFT JOIN communities com ON p.community_id = com.id
    LEFT JOIN (
      SELECT
        post_id,
        COUNT(*) FILTER (WHERE vote = 'upvote') AS upvotes,
        COUNT(*) FILTER (WHERE vote = 'downvote') AS downvotes
      FROM votes
      GROUP BY post_id
    ) v ON p.id = v.post_id
    LEFT JOIN (
      SELECT
        parent_post_id,
        COUNT(*) AS comments_count
      FROM posts
      WHERE parent_post_id IS NOT NULL
      GROUP BY parent_post_id
    ) c ON p.id = c.parent_post_id
    LEFT JOIN votes uv
      ON p.id = uv.post_id
      AND ${userId}::int IS NOT NULL
      AND uv.user_id = ${userId}::int
    WHERE p.community_id = ${communityId}
      AND p.parent_post_id IS NULL
    ORDER BY p.created_at DESC, p.id DESC;
  `;
};

const readOne = async (postId, communityId, userId = null) => {
  const result = await sql`
    SELECT
      p.*,
      u.email AS author_email,
      com.name AS community_name,
      COALESCE(v.upvotes, 0)::int AS upvotes,
      COALESCE(v.downvotes, 0)::int AS downvotes,
      COALESCE(c.comments_count, 0)::int AS comments,
      uv.vote AS user_vote
    FROM posts p
    LEFT JOIN users u ON p.created_by = u.id
    LEFT JOIN communities com ON p.community_id = com.id
    LEFT JOIN (
      SELECT
        post_id,
        COUNT(*) FILTER (WHERE vote = 'upvote') AS upvotes,
        COUNT(*) FILTER (WHERE vote = 'downvote') AS downvotes
      FROM votes
      WHERE post_id = ${postId}
      GROUP BY post_id
    ) v ON p.id = v.post_id
    LEFT JOIN (
      SELECT
        parent_post_id,
        COUNT(*) AS comments_count
      FROM posts
      WHERE parent_post_id = ${postId}
      GROUP BY parent_post_id
    ) c ON p.id = c.parent_post_id
    LEFT JOIN votes uv
      ON p.id = uv.post_id
      AND ${userId}::int IS NOT NULL
      AND uv.user_id = ${userId}::int
    WHERE p.id = ${postId}
      AND p.community_id = ${communityId}
      AND p.parent_post_id IS NULL;
  `;

  return result[0] || null;
};

const create = async (userId, communityId, title, content) => {
  const result = await sql`
    INSERT INTO posts (community_id, title, content, created_by)
    VALUES (${communityId}, ${title}, ${content}, ${userId})
    RETURNING id;
  `;

  return readOne(result[0].id, communityId, userId);
};

const deleteById = async (userId, postId, communityId) => {
  const result = await sql`
    DELETE FROM posts
    WHERE id = ${postId}
      AND community_id = ${communityId}
      AND parent_post_id IS NULL
      AND created_by = ${userId}
    RETURNING *;
  `;

  return result[0] || null;
};

const castVote = async (userId, postId, communityId, voteType) => {
  const postCheck = await sql`
    SELECT id FROM posts
    WHERE id = ${postId}
      AND community_id = ${communityId}
      AND parent_post_id IS NULL;
  `;

  if (postCheck.length === 0) {
    throw new Error("Post not found");
  }

  const existing = await sql`
    SELECT vote FROM votes
    WHERE user_id = ${userId} AND post_id = ${postId};
  `;

  if (existing.length > 0 && existing[0].vote === voteType) {
    await sql`
      DELETE FROM votes
      WHERE user_id = ${userId} AND post_id = ${postId};
    `;
  } else {
    await sql`
      INSERT INTO votes (user_id, post_id, vote)
      VALUES (${userId}, ${postId}, ${voteType})
      ON CONFLICT (user_id, post_id)
      DO UPDATE SET vote = ${voteType};
    `;
  }

  return readOne(postId, communityId, userId);
};

export const upvote = (userId, postId, communityId) =>
  castVote(userId, postId, communityId, "upvote");

export const downvote = (userId, postId, communityId) =>
  castVote(userId, postId, communityId, "downvote");

export const getHomepagePosts = async (userId = null) => {
  return await sql`
    SELECT
      p.*,
      u.email AS author_email,
      com.name AS community_name,
      COALESCE(v.upvotes, 0)::int AS upvotes,
      COALESCE(v.downvotes, 0)::int AS downvotes,
      COALESCE(c.comments_count, 0)::int AS comments,
      uv.vote AS user_vote
    FROM posts p
    LEFT JOIN users u ON p.created_by = u.id
    LEFT JOIN communities com ON p.community_id = com.id
    LEFT JOIN (
      SELECT
        post_id,
        COUNT(*) FILTER (WHERE vote = 'upvote') AS upvotes,
        COUNT(*) FILTER (WHERE vote = 'downvote') AS downvotes
      FROM votes
      GROUP BY post_id
    ) v ON p.id = v.post_id
    LEFT JOIN (
      SELECT
        parent_post_id,
        COUNT(*) AS comments_count
      FROM posts
      WHERE parent_post_id IS NOT NULL
      GROUP BY parent_post_id
    ) c ON p.id = c.parent_post_id
    LEFT JOIN votes uv
      ON p.id = uv.post_id
      AND ${userId}::int IS NOT NULL
      AND uv.user_id = ${userId}::int
    WHERE p.parent_post_id IS NULL
    ORDER BY p.created_at DESC, p.id DESC
    LIMIT 50;
  `;
};

export { create, deleteById, readAll, readOne };
