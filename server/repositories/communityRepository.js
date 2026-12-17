import sql from "../database/database.js";

const create = async (userId, name, description) => {
  const result = await sql`
    INSERT INTO communities (name, description, created_by)
    VALUES (${name}, ${description}, ${userId})
    RETURNING *;
  `;

  return findById(result[0].id);
};

const deleteById = async (userId, id) => {
  const result = await sql`
    DELETE FROM communities
    WHERE id = ${id} AND created_by = ${userId}
    RETURNING *;
  `;

  return result[0] || null;
};

const findAll = async () => {
  return await sql`
    SELECT
      c.*,
      u.email AS author_email,
      COALESCE(pc.post_count, 0)::int AS post_count
    FROM communities c
    LEFT JOIN users u ON c.created_by = u.id
    LEFT JOIN (
      SELECT community_id, COUNT(*) AS post_count
      FROM posts
      WHERE parent_post_id IS NULL
      GROUP BY community_id
    ) pc ON c.id = pc.community_id
    ORDER BY c.created_at DESC, c.id DESC;
  `;
};

const findById = async (id) => {
  const result = await sql`
    SELECT
      c.*,
      u.email AS author_email,
      COALESCE(pc.post_count, 0)::int AS post_count
    FROM communities c
    LEFT JOIN users u ON c.created_by = u.id
    LEFT JOIN (
      SELECT community_id, COUNT(*) AS post_count
      FROM posts
      WHERE parent_post_id IS NULL
      GROUP BY community_id
    ) pc ON c.id = pc.community_id
    WHERE c.id = ${id};
  `;

  return result[0] || null;
};

export { create, deleteById, findAll, findById };
