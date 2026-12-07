# API Reference

All responses use `{ "success": boolean, "message": string, "data": {}, "errors": [] }`.

## Authentication

- `POST /api/auth/login` - Login with `identifier` and `password`
- `POST /api/auth/logout` - Revoke refresh session
- `GET /api/auth/me` - Return current user and permissions
- `POST /api/auth/refresh` - Refresh the access token
- `PUT /api/auth/profile` - Update own permitted profile fields
- `POST /api/auth/change-password` - Change own password

JWT and CSRF cookies are used. Mutating requests require `X-CSRF-Token` matching the readable CSRF cookie.

## Users

- `GET /api/users` - Paginated list, search, role/department/status filters
- `GET /api/users/:id` - User details
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Soft delete user
- `PATCH /api/users/:id/status` - Activate/deactivate user
- `PATCH /api/users/:id/role` - Assign role
- `POST /api/users/:id/reset-password` - Reset password

Every endpoint requires authentication and its documented granular permission. Manager access is additionally constrained to the manager's department and allowed staff role.

## Roles and permissions

- `GET /api/roles`
- `PUT /api/roles/:id/permissions`
- `GET /api/permissions`

## Dashboard

- `GET /api/dashboard/stats`
