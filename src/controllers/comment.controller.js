import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api_response.js";
import { ApiError } from "../utils/api_error.js";
import { Comment } from "../models/comment.model.js";
import { Card } from "../models/card.model.js";
import { Project } from "../models/project.model.js";
import { Membership } from "../models/memebership.model.js";
import { logActivity } from "../utils/activity_logger.js";

const createComment = asyncHandler(async (req, res) => {
  const { cardId } = req.params;
  const { content } = req.body;

  const card = await Card.findById(cardId);
  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  const project = await Project.findById(card.projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const membership = await Membership.findOne({
    organizationId: project.organization,
    userId: req.user._id
  });

  if (!membership) {
    throw new ApiError(403, "You're not a part of this organization");
  }

  const comment = await Comment.create({
    card: card._id,
    author: req.user._id,
    content
  });

  if (!comment) {
    throw new ApiError(400, "Unable to create the comment");
  }

  await logActivity({
    organizationId: project.organization,
    projectId: card.projectId,
    cardId: card._id,
    actorId: req.user._id,
    action: "COMMENT_ADDED",
    metadata: {
      commentId: comment._id
    }
  });

  return res
    .status(201)
    .json(new ApiResponse(
      201,
      { comment },
      "Comment created successfully"
    ));
});

const getCardComments = asyncHandler(async (req, res) => {
  const { cardId } = req.params;

  const card = await Card.findById(cardId);
  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  const project = await Project.findById(card.projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const membership = await Membership.findOne({
    organizationId: project.organization,
    userId: req.user._id
  });

  if (!membership) {
    throw new ApiError(403, "You're not a part of this organization");
  }

  const comments = await Comment.find({
    card: card._id
  })
    .sort({ createdAt: 1 })
    .populate("author", "name email avatar");

  return res
    .status(200)
    .json(new ApiResponse(
      200,
      { comments },
      "Card comments fetched successfully"
    ));
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const card = await Card.findById(comment.card);
  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  const project = await Project.findById(card.projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const membership = await Membership.findOne({
    organizationId: project.organization,
    userId: req.user._id
  });

  if (!membership) {
    throw new ApiError(403, "You're not a part of this organization");
  }

  if (!comment.author.equals(req.user._id)) {
    throw new ApiError(403, "Only the author can edit this comment");
  }

  comment.content = content;
  await comment.save();

  return res
    .status(200)
    .json(new ApiResponse(
      200,
      { comment },
      "Comment updated successfully"
    ));
});

// the card can be deleted by the user and Owner/Admin
const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const card = await Card.findById(comment.card);
  if (!card) {
    throw new ApiError(404, "Card not found");
  }

  const project = await Project.findById(card.projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const membership = await Membership.findOne({
    organizationId: project.organization,
    userId: req.user._id
  });

  if (!membership) {
    throw new ApiError(403, "You're not a part of this organization");
  }

  const isAuthor = comment.author.equals(req.user._id);
  const canModerate = ["OWNER", "ADMIN"].includes(membership.role);

  if (!isAuthor && !canModerate) {
    throw new ApiError(403, "You do not have permission to delete this comment");
  }

  const deletedComment = await Comment.findByIdAndDelete(commentId);
  if (!deletedComment) {
    throw new ApiError(400, "Unable to delete the comment");
  }

  return res
    .status(204)
    .json(new ApiResponse(
      204,
      {},
      "Comment deleted successfully"
    ));
});

export {
  createComment,
  getCardComments,
  updateComment,
  deleteComment
};
