import { asyncHandler } from "../utils/asyncHandler.js";
import { readFile, writeFile } from "fs/promises";
import { ApiError } from "../utils/api_error.js";
import "dotenv/config";

const LIMIT = Number(process.env.LIMIT);
const REFILL_TIME = Number(process.env.REFILL_TIME);
const STATE_FILE = "./state/limitingState.json";

const checkLimit = asyncHandler(async (req, res, next) => {
  const now = Date.now();
  const userIP = req.ip;

  const file = await readFile(STATE_FILE, "utf8");
  const fileData = JSON.parse(file);

  const existingUser = fileData.find(
    (user) => user.IP === userIP
  );

  // first user
  if (!existingUser) {
    const newUser = {
      IP: userIP,
      token: LIMIT - 1,
      lastRefill: now
    };

    fileData.push(newUser);

    await writeFile(
      STATE_FILE,
      JSON.stringify(fileData, null, 2),
      "utf8"
    );

    return next();
  }

  const timeElapsed = (now - existingUser.lastRefill) / 1000;
  const newTokens = Math.floor(timeElapsed / REFILL_TIME);

  const availableTokens = Math.min(LIMIT, existingUser.token + newTokens);

  if (availableTokens < 1) {
    throw new ApiError(429, "Too Many Requests");
  }

  const bucketIsFull = availableTokens === LIMIT;
  const updatedLastRefill = bucketIsFull ? now : existingUser.lastRefill + newTokens * REFILL_TIME * 1000;

  const updatedTokenCount = availableTokens - 1;
  const updatedFileData = fileData.map((user) =>
    user.IP === userIP
      ? {
          ...user,
          token: updatedTokenCount,
          lastRefill: updatedLastRefill
        }
      : user
  );

  await writeFile(
    STATE_FILE,
    JSON.stringify(updatedFileData, null, 2),
    "utf8"
  );

  return next();
});

export { checkLimit };
