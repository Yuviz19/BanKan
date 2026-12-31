import { Router } from "express";
import {
  createComment,
  getCardComments,
  updateComment,
  deleteComment
} from "../controllers/comment.controller.js";
import {
  createCommentValidator,
  updateCommentValidator
} from "../validators/comment.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { verifyJWT } from "../middlewares/verifyJWT.middleware.js";

const router = Router();

router.route("/projects/cards/:cardId/comments")
  .get(verifyJWT, getCardComments)
  .post(verifyJWT, validate(createCommentValidator), createComment);

router.route("/cards/:cardId/comments")
  .get(verifyJWT, getCardComments)
  .post(verifyJWT, validate(createCommentValidator), createComment);

router.route("/projects/comments/:commentId")
  .patch(verifyJWT, validate(updateCommentValidator), updateComment)
  .delete(verifyJWT, deleteComment);

router.route("/comments/:commentId")
  .patch(verifyJWT, validate(updateCommentValidator), updateComment)
  .delete(verifyJWT, deleteComment);

export default router;
