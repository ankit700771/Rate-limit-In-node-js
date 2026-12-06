import { prisma } from "../lib/prisma.js";

export interface CreateUserData {
  email: string;
  passwordHash: string;
  name?: string;
}

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export function createUser({ email, passwordHash, name }: CreateUserData) {
  return prisma.user.create({
    data: { email, passwordHash, ...(name !== undefined && { name }) },
  });
}
