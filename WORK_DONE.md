# BanKan — Work Completed

## Project Overview

BanKan is a collaborative Kanban and project-management backend built with Node.js, Express, MongoDB (Mongoose), Zod, JWT, bcrypt, Multer, Supabase Storage, and Winston.

The codebase follows a modular monolith structure:

- `src/models` — Mongoose schemas
- `src/controllers` — request handlers
- `src/routes` — Express route definitions
- `src/validators` — Zod request schemas
- `src/middlewares` — auth, permissions, validation, uploads, error handling
- `src/utils` — API response/error helpers, logger, constants
- `src/db` — database connection helper

---

## Completed Work

### 1. Foundation and Infrastructure

- Express application setup with security and parsing middleware:
  - `helmet`
  - `compression`
  - `cors`
  - `express.json` / `express.urlencoded`
  - `cookie-parser`
  - static files from `public`
- Winston logger with console and file outputs (`logs/app.log`, `logs/error.log`).
- Morgan request logging integrated with Winston.
- Centralized error handling middleware.
- Standardized `ApiResponse`, `ApiError`, and `asyncHandler` utilities.
- Healthcheck endpoint with MongoDB connection state reporting.
- Environment loading via `dotenv`.
- MongoDB connection helper in `src/db/connect.js`.
- Git repository initialized and incremental commit history maintained.

### 2. Data Models

Created Mongoose models for the V1 domain:

- `User` — name, email, password, avatar, refresh token; bcrypt password hashing hook; password verification; access/refresh JWT generation.
- `Organization` — name, description, owner reference.
- `Membership` — organization/user relationship with roles (`OWNER`, `ADMIN`, `MEMBER`); unique index per organization/user pair.
- `Invitation` — organization, email, role, expiry, status lifecycle, inviter.
- `Project` — organization, name, description, creator, embedded columns.
- `Card` — title, description, column, project, position, priority, due date, creator, assignee.
- `Comment` — card, author, content.
- `Activity` — organization/project/card references, actor, action, metadata.

### 3. Authentication and User Management

- User registration with Zod validation.
- Login/logout with HTTP-only cookie-based access and refresh tokens.
- Access token renewal using refresh token rotation.
- JWT verification middleware.
- Current user profile retrieval.
- Profile update with name and avatar support.
- Password change endpoint.
- Avatar upload through Multer and Supabase Storage with local temp-file cleanup.
- Email uniqueness check on registration.
- Consistent exclusion of sensitive fields (`password`, `refreshToken`) from responses.

### 4. Organizations and Authorization

- Organization CRUD controllers:
  - Create organization with owner membership.
  - List organizations for the current user.
  - Fetch organization details.
  - Update organization name/description.
  - Delete organization.
- Role-based permission middleware for organization resources.
- Organization routes protected with JWT and role checks.
- Organization Zod validators for create/update.

### 5. Membership Management

- List organization members with user details.
- Update member role.
- Remove member.
- Membership validators for role updates.
- Membership routes protected with JWT and role checks.

### 6. Invitations

- Create invitation with duplicate-member and duplicate-pending-invite checks.
- 48-hour invitation expiry.
- List invitations for an organization.
- List invitations for the authenticated user.
- Accept invitation and create membership.
- Reject invitation.
- Revoke/cancel invitation with role authorization.
- Invitation validators.

### 7. Projects and Columns

- Create project within an organization.
- List projects for an organization.
- Fetch project details.
- Update project name/description.
- Delete project and associated cards.
- Embedded column management:
  - Create column with duplicate-name validation and ordering.
  - Update column name/position.
  - Delete column.
- Project and column Zod validators.
- Routes protected with JWT and permission middleware.

### 8. Cards

- Create card in a column with:
  - Position calculation.
  - Optional description, priority, due date.
  - Assignee lookup with organization membership validation.
- List project cards sorted by column and position.
- Fetch single card with assignee/creator details.
- Update card fields and assignment/unassignment.
- Delete card.
- Move card between columns with position recalculation.
- Card Zod validators for create/update/move.

### 9. Supporting Utilities and Middleware

- Zod validation middleware.
- JWT authentication middleware.
- Role-based permission middleware.
- Multer avatar upload middleware.
- API error/response contracts.
- Activity, priority, role, invitation-status, and task-status constants.
- Test route for error-handling verification.

---

## Bug Fixes Completed in Final Review

A full project review was performed and the following issues were fixed:

- Added missing default export to the membership router, which previously prevented the application from starting.
- Fixed broken permission middleware:
  - Corrected `orgId`/`organisationId` typos.
  - Used the correct `userId` field on `Membership`.
  - Added organization resolution from `projectId` and `cardId` route params.
- Fixed organization controller:
  - Mapped API `title` to model `name`.
  - Corrected `assigned`/`organizationId` field typos.
  - Fixed incorrect `req.params` destructuring.
  - Fixed undefined `orgId` references and ownership lookup.
- Fixed project controller:
  - Corrected `oragnizationId` to `organization`.
  - Fixed deletion order and project-not-found handling.
  - Prevented crash when creating a column on a project with no columns.
  - Fixed `deleteColumn` filter that previously removed all columns.
- Fixed card update assignee email handling.
- Fixed invitation acceptance to check membership in the target organization.
- Added authorization check for invitation cancellation.
- Fixed invitation cancellation route parameter typo.
- Fixed logout cookie clearing values.
- Fixed user password update route path typo.
- Fixed temp avatar file cleanup on registration/profile errors.
- Fixed healthcheck error status code consistency.
- Fixed permission constants owner typo.
- Corrected password update validation rules.
- Fixed project route mounting and paths.
- Fixed card move route path.
- Ensured environment variables are loaded before app configuration is evaluated.

---

## Current API Routes

### Health

- `GET /api/v1/healthCheck/`
- `GET /api/v1/healthCheck/test`

### Auth / Users

- `POST /api/v1/auth/register-user`
- `POST /api/v1/auth/login`
- `PATCH /api/v1/auth/logout`
- `PATCH /api/v1/auth/renew-access-token`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/update-profile`
- `PATCH /api/v1/auth/update-password`

### Organizations

- `POST /api/v1/organisation/organization`
- `GET /api/v1/organisation/organization`
- `GET /api/v1/organisation/:organizationId`
- `PATCH /api/v1/organisation/:organizationId`
- `DELETE /api/v1/organisation/:organizationId`

### Memberships

- `GET /api/v1/membership/organizations/:organizationId/members`
- `PATCH /api/v1/membership/organizations/:organizationId/members/:userId`
- `DELETE /api/v1/membership/organizations/:organizationId/members/:userId`

### Invitations

- `POST /api/v1/invitations/:organizationId`
- `GET /api/v1/invitations/:organizationId`
- `GET /api/v1/invitations/`
- `PATCH /api/v1/invitations/accept/:invitationId`
- `PATCH /api/v1/invitations/reject/:invitationId`
- `PATCH /api/v1/invitations/revoke/:invitationId`

### Projects and Columns

- `POST /api/v1/organizations/:organizationId/projects`
- `GET /api/v1/organizations/:organizationId/projects`
- `GET /api/v1/projects/:projectId`
- `PATCH /api/v1/projects/:projectId`
- `DELETE /api/v1/projects/:projectId`
- `POST /api/v1/projects/:projectId/columns`
- `PATCH /api/v1/projects/:projectId/columns/:columnId`
- `DELETE /api/v1/projects/:projectId/columns/:columnId`

### Cards

- `POST /api/v1/projects/:projectId/columns/:columnId/cards`
- `GET /api/v1/projects/:projectId/cards`
- `GET /api/v1/projects/cards/:cardId`
- `PATCH /api/v1/projects/cards/:cardId`
- `DELETE /api/v1/projects/cards/:cardId`
- `PATCH /api/v1/projects/cards/:cardId/move`

---

## Verification

- All source files pass `node --check`.
- `src/app.js` imports successfully with all routes mounted.

---

## Remaining / Future Work (from PRD)

- Card comments API (models exist, controllers/routes not implemented).
- Activity/audit log API (model exists, controllers/routes not implemented).
- Search endpoint.
- Rate limiting on sensitive auth endpoints.
- Cursor-based pagination for cards, comments, and activities.
- Automated test suite.
- Additional hardening, indexes, and Dockerization.
