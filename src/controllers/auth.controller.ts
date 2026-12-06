import type { Request, Response } from "express";
import { badRequest } from "../lib/common/errors.js";
import { signin, signup } from "../services/auth.service.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export async function signupController(req: Request, res: Response) {
  const { email, password, name } = req.body ?? {};

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    throw badRequest("A valid email is required");
  }
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  if (name !== undefined && typeof name !== "string") {
    throw badRequest("Name must be a string");
  }

  const user = await signup({ email, password, ...(name !== undefined && { name }) });

  res.status(201).json({ user });
}

export async function signinController(req: Request, res: Response) {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || email.trim() === "") {
    throw badRequest("Email is required");
  }
  if (typeof password !== "string" || password === "") {
    throw badRequest("Password is required");
  }

  const { user, accessToken, refreshToken } = await signin({ email, password });

  res.status(200).json({ user, accessToken, refreshToken });
}
