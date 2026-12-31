import express from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";

import logger from "./utils/logger.js";
import morgan from "morgan";

import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();
app.use(helmet());
app.use(compression());

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// cors config
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ]
  })
);

// logger config
const morganFormat = ":method :url :status :response-time ms";
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const parts = message.trim().split(" ");

        const logObject = {
          method: parts[0],
          url: parts[1],
          status: parts[2],
          responseTime: parts[3],
        };

        logger.info(JSON.stringify(logObject));
      },
    },
  }),
);

// routes
import heathCheckRoute from "./routes/healthcheck.route.js";
import userRouter from "./routes/user.route.js";
import orgRouter from "./routes/organisation.route.js";
import membershipRouter from "./routes/membership.route.js"
import invitationRouter from "./routes/invitation.route.js"
import projectRouter from "./routes/project.route.js";
import cardRouter from "./routes/card.route.js";
import commentRouter from "./routes/comment.route.js";
import activityRouter from "./routes/activity.route.js";

app.use("/api/v1/healthCheck", heathCheckRoute);
app.use("/api/v1/auth", userRouter);
app.use("/api/v1/organisation", orgRouter);
app.use("/api/v1/membership", membershipRouter);
app.use("/api/v1/invitations", invitationRouter);
app.use("/api/v1/", projectRouter);
app.use("/api/v1/", cardRouter);
app.use("/api/v1/", commentRouter);
app.use("/api/v1/", activityRouter);

// error handling middleware
app.use(errorHandler);

export default app;
