import { env } from "$env/dynamic/public";

export const getApiUrl = () => env.PUBLIC_API_URL || "http://localhost:8000";
