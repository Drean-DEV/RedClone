import sql from "../database/database.js";

export const create = async ({ email, password_hash }) => {
  const result = await sql`
    INSERT INTO users (email, password_hash)
    VALUES (${email}, ${password_hash})
    RETURNING id, email, created_at;
  `;

  return result[0];
};

export const findByEmail = async (email) => {
  const result = await sql`
    SELECT *
    FROM users
    WHERE lower(trim(email)) = lower(trim(${email}));
  `;

  return result[0] || null;
};
