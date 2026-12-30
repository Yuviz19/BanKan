import { Membership } from "../models/memebership.model.js";
import { Project } from "../models/project.model.js";
import { Card } from "../models/card.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/api_error.js";

export const validatePermission = (role = []) => {
  return asyncHandler(async (req, res, next) => {
    const user = req.user;
    let organizationId = req.params.organizationId || req.params.organisationId;

    if (!organizationId && req.params.projectId) {
      const project = await Project.findById(req.params.projectId).select("organization");
      if (!project) {
        throw new ApiError(404, "Unable to find the project");
      }
      organizationId = project.organization;
    }

    if (!organizationId && req.params.cardId) {
      const card = await Card.findById(req.params.cardId).select("projectId");
      if (!card) {
        throw new ApiError(404, "Card not found");
      }
      const project = await Project.findById(card.projectId).select("organization");
      if (!project) {
        throw new ApiError(404, "Unable to find the project");
      }
      organizationId = project.organization;
    }

    if (!organizationId) {
      throw new ApiError(400, "Organisation Id is missing");
    }

    const membership = await Membership.findOne({
      userId: user._id,
      organizationId
    });

    if (!membership) {
      throw new ApiError(403, "You are not a member of this organisation");
    }

    const userRole = membership.role;

    if (!role.includes(userRole)) {
      throw new ApiError(403, "You are not authorized to performed this task");
    }

    next();
  });
}
