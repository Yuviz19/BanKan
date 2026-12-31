import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api_response.js";
import { ApiError } from "../utils/api_error.js";
import { Activity } from "../models/activity.model.js";
import { Project } from "../models/project.model.js";
import { Membership } from "../models/memebership.model.js";

const listActivities = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId || req.query.projectId;
  const organizationId = req.params.organizationId || req.query.organizationId;

  let project = null;

  if (projectId) {
    project = await Project.findById(projectId);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }
  }

  const resolvedOrganizationId = project
    ? project.organization
    : organizationId;

  if (!resolvedOrganizationId) {
    throw new ApiError(400, "projectId or organizationId is required");
  }

  const membership = await Membership.findOne({
    organizationId: resolvedOrganizationId,
    userId: req.user._id
  });

  if (!membership) {
    throw new ApiError(403, "You're not a part of this organization");
  }

  const filter = project
    ? { projectId: project._id }
    : { organizationId: resolvedOrganizationId };

  if (req.query.cardId) {
    filter.cardId = req.query.cardId;
  }

  const activities = await Activity.find(filter)
    .sort({ createdAt: -1 })
    .populate("actorId", "name email avatar");

  return res
    .status(200)
    .json(new ApiResponse(
      200,
      { activities },
      "Activities fetched successfully"
    ));
});

export {
  listActivities
};
