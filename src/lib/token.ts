import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { JWT_ACCESS_EXPIRES_IN, JWT_ACCESS_SECRET } from "../config/env_config.js";

export function signAccessToken(userId: string) {
  const options: jwt.SignOptions = {
    subject: userId,
    expiresIn: JWT_ACCESS_EXPIRES_IN as NonNullable<jwt.SignOptions["expiresIn"]>,
  };
  return jwt.sign({}, JWT_ACCESS_SECRET, options);
}

export function generateRefreshToken() {
  return randomBytes(48).toString("hex");
}

// Only the hash of a refresh token is stored in the database.
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
