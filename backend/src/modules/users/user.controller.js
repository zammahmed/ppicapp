import * as service from './user.service.js';

const handle = (fn) => async (req, res, next) => {
  try { const data = await fn(req, res); res.json({ success: true, message: 'Success', data }); }
  catch (error) { next(error); }
};

export const listUsers = handle((req) => service.listUsers(req.user, req.query));
export const getUser = handle((req) => service.getUser(req.user, req.params.id));
export async function createUser(req, res, next) {
  try {
    const data = await service.createUser(req.user, req.body, req);
    res.status(201).json({ success: true, message: 'User created successfully', data: { user: data } });
  } catch (error) { next(error); }
}
export const updateUser = handle((req) => service.updateUser(req.user, req.params.id, req.body, req));
export const deleteUser = handle(async (req) => { await service.deleteUser(req.user, req.params.id, req); return {}; });
export const setStatus = handle((req) => service.setStatus(req.user, req.params.id, req.body.isActive, req));
export const changeRole = handle((req) => service.changeRole(req.user, req.params.id, req.body.roleId, req));
export const resetPassword = handle(async (req) => { await service.resetPassword(req.user, req.params.id, req.body.password, req); return {}; });
