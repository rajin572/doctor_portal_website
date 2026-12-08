import { jwtDecode } from "jwt-decode";

/** Decodes a JWT payload without verifying it (the API verifies; this is for UI and routing only). */
export const decodedToken = (token: string): unknown => {
  if (!token || token.split(".").length !== 3) return null;
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
};
