export const ACCESS_TOKEN_KEY = "accessToken";
export const ROLE_ID_KEY = "userRoleId";

const rawBaseUrl = import.meta.env.VITE_BASE_URL || "http://localhost:3000/api";
const rawApiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

function resolveBaseUrl(raw) {
  if (typeof window === "undefined") return raw;
  const isLocalConfig = raw.includes("localhost");
  const isDeployedHost =
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1";
  if (isLocalConfig && isDeployedHost) {
    return `${window.location.origin}/api`;
  }
  return raw;
}

export const BASE_URL = resolveBaseUrl(rawBaseUrl);
export const API_BASE_URL = resolveBaseUrl(rawApiBaseUrl);
