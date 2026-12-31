import { Activity } from "../models/activity.model.js";

const logActivity = async ({
  organizationId,
  projectId,
  cardId,
  actorId,
  action,
  metadata = {}
}) => {
  return Activity.create({
    organizationId,
    projectId,
    cardId,
    actorId,
    action,
    metadata
  });
};

export { logActivity };
