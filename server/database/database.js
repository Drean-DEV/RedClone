import postgres from "postgres";

const databaseUrl = Deno.env.get("DATABASE_URL");
const sql = databaseUrl ? postgres(databaseUrl) : postgres();

export default sql;
