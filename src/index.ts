import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { PORT, RATE_LIMIT_CAPACITY, RATE_LIMIT_REFILL_PER_SECOND } from "./config/env_config.js";
import { prisma } from "./lib/prisma.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { rateLimiter } from "./middlewares/rate-limit.middleware.js";
import router from "./routes/auth.routes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(rateLimiter({ capacity: RATE_LIMIT_CAPACITY, refillPerSecond: RATE_LIMIT_REFILL_PER_SECOND }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router);

app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
});
