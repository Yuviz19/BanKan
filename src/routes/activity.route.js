import { Router } from "express";
import { listActivities } from "../controllers/activity.controller.js";
import { verifyJWT } from "../middlewares/verifyJWT.middleware.js";

const router = Router();

router.route("/activities")
  .get(verifyJWT, listActivities);

router.route("/projects/:projectId/activities")
  .get(verifyJWT, listActivities);

router.route("/organizations/:organizationId/activities")
  .get(verifyJWT, listActivities);

export default router;
