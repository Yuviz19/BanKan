export const UserRoleEnum = {
  OWNER: "owner",
  ADMIN: "admin",
  MEMBER: "member"
}

export const AvailableUserRoler = Object.values(UserRoleEnum);

export const invitationStatusEnum = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  EXPIRED: "expired",
  CANCELLED: "cancelled"
}

export const AvailableInvStatus = Object.values(invitationStatusEnum);

export const taskStatusEnum = {
  "TO-DO": "to-do",
  "IN PROGRESS": "in progress",
  DONE: "done"
}

export const AvailableTasks = Object.values(taskStatusEnum);

export const priorityEnum = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent"
}

export const AvailablePriority = Object.values(priorityEnum);

export const activityEnum = {
  CARD_CREATED: "CARD_CREATED",
  CARD_UPDATED: "CARD_UPDATED",
  CARD_MOVED: "CARD_MOVED",
  CARD_ASSIGNED: "CARD_ASSIGNED",
  CARD_DELETED: "CARD_DELETED",
  PRIORITY_CHANGED: "PRIORITY_CHANGED",
  COMMENT_ADDED: "COMMENT_ADDED"
}

export const AvailableActivities = Object.values(activityEnum);
