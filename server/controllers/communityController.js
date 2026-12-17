import * as communityRepository from "../repositories/communityRepository.js";

const readAll = async (c) => {
  const communities = await communityRepository.findAll();
  return c.json(communities, 200);
};

const readOne = async (c) => {
  const communityId = Number(c.req.param("communityId"));
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const community = await communityRepository.findById(communityId);
  if (!community) {
    return c.json({ error: "Community not found" }, 404);
  }

  return c.json(community, 200);
};

const create = async (c) => {
  const user = c.get("user");
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string"
    ? body.description.trim()
    : "";

  if (!name || !description) {
    return c.json({ error: "Community name and description are required" }, 400);
  }
  if (name.length > 80) {
    return c.json({ error: "Community name must be 80 characters or fewer" }, 400);
  }
  if (description.length > 400) {
    return c.json({ error: "Description must be 400 characters or fewer" }, 400);
  }

  try {
    const newCommunity = await communityRepository.create(
      user.id,
      name,
      description,
    );
    return c.json(newCommunity, 201);
  } catch (error) {
    if (error?.code === "23505") {
      return c.json(
        { error: "A community with this name already exists" },
        409,
      );
    }
    console.error("Error creating community:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

const deleteById = async (c) => {
  const user = c.get("user");
  const communityId = Number(c.req.param("communityId"));
  if (!Number.isInteger(communityId) || communityId <= 0) {
    return c.json({ error: "Invalid community id" }, 400);
  }

  const existing = await communityRepository.findById(communityId);
  if (!existing) {
    return c.json({ error: "Community not found" }, 404);
  }
  if (existing.created_by !== user.id) {
    return c.json({ error: "You can only delete communities you created" }, 403);
  }

  const deletedCommunity = await communityRepository.deleteById(
    user.id,
    communityId,
  );
  if (!deletedCommunity) {
    return c.json({ error: "Community not found" }, 404);
  }

  return c.json(deletedCommunity, 200);
};

export { create, deleteById, readAll, readOne };
