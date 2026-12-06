import bcrypt from "bcryptjs";
import { REFRESH_TOKEN_TTL_DAYS } from "../config/env_config.js";
import { conflict, unauthorized } from "../lib/common/errors.js";
import { generateRefreshToken, hashToken, signAccessToken } from "../lib/token.js";
import { createRefreshToken } from "../repositories/refresh-token.repository.js";
import {
  createUser,
  findUserByEmail,
} from "../repositories/user.repository.js";

const SALT_ROUNDS = 10;

export interface SignupInput {
  email: string;
  password: string;
  name?: string;
}

export async function signup({ email, password, name }: SignupInput) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    throw conflict("Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser({
    email: normalizedEmail,
    passwordHash,
    ...(name !== undefined && { name }),
  });

  const { passwordHash: _omit, ...safeUser } = user;
  return safeUser;
}

export interface SigninInput {
  email: string;
  password: string;
}

// Compared against when the email is unknown so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

export async function signin({ email, password }: SigninInput) {
  const user = await findUserByEmail(email.trim().toLowerCase());

  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw unauthorized("Invalid email or password");
  }

  const accessToken = signAccessToken(user.id);
  const refreshToken = generateRefreshToken();
  await createRefreshToken({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
  });

  const { passwordHash: _omit, ...safeUser } = user;
  return { user: safeUser, accessToken, refreshToken };
}
