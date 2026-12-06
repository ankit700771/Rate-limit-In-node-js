import { prisma } from "../lib/prisma.js";

export interface CreateRefreshTokenData {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export function createRefreshToken(data: CreateRefreshTokenData) {
  return prisma.refreshToken.create({ data });
}
