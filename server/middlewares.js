import * as jwt from "@hono/hono/jwt";

export const JWT_SECRET =
  Deno.env.get("JWT_SECRET") || "dev_jwt_secret_change_me";
export const JWT_ALG = "HS256";

export const authenticate = async (c, next) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Missing or invalid authorization header" }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const payload = await jwt.verify(token, JWT_SECRET, JWT_ALG);
    c.set("user", payload);
    await next();
  } catch {
    return c.json({ error: "Invalid or expired token" }, 401);
  }
};

export const optionalAuthenticate = async (c, next) => {
  const authHeader = c.req.header("Authorization");

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      const payload = await jwt.verify(token, JWT_SECRET, JWT_ALG);
      c.set("user", payload);
    } catch {
      // Ignore invalid token on public read routes
    }
  }

  await next();
};
