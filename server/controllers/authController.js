import * as jwt from "@hono/hono/jwt";
import { hash, verify } from "scrypt";
import * as authRepository from "../repositories/authRepository.js";
import { JWT_ALG, JWT_SECRET } from "../middlewares.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const register = async (c) => {
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    return c.json({ error: "Please provide a valid email address." }, 400);
  }

  if (password.length < 6) {
    return c.json({ error: "Password must be at least 6 characters long." }, 400);
  }

  const passwordHash = hash(password);

  try {
    await authRepository.create({ email, password_hash: passwordHash });
  } catch (error) {
    if (error?.code === "23505") {
      return c.json(
        { error: "An account with this email already exists." },
        409,
      );
    }
    console.error("Error registering user:", error);
    return c.json({ error: "Registration failed." }, 500);
  }

  return c.json(
    { message: "Account created successfully! You can now log in." },
    201,
  );
};

export const login = async (c) => {
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return c.json({ error: "Email and password are required." }, 400);
  }

  const foundUser = await authRepository.findByEmail(email);

  if (!foundUser) {
    return c.json({ error: "Incorrect email or password." }, 401);
  }

  const isValid = verify(password, foundUser.password_hash);
  if (!isValid) {
    return c.json({ error: "Incorrect email or password." }, 401);
  }

  const user = {
    id: foundUser.id,
    email: foundUser.email,
  };

  const payload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };

  const token = await jwt.sign(payload, JWT_SECRET, JWT_ALG);

  return c.json({
    message: "Login successful!",
    user,
    token,
  });
};

export const me = (c) => {
  const payload = c.get("user");
  return c.json({
    user: {
      id: payload.id,
      email: payload.email,
    },
  });
};
