import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError, notFound } from "../lib/common/errors.js";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { message: err.message } });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: { message: "Invalid JSON body" } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } });
};
