export const PERMISSIONS = [
  'users.view',
  'users.view-details',
  'users.create',
  'users.update',
  'users.delete',
  'users.change-role',
  'users.activate',
  'users.deactivate',
  'users.reset-password',
  'roles.view',
  'roles.create',
  'roles.update',
  'roles.delete',
  'roles.assign-permissions',
  'dashboard.view',
  'profile.view',
  'profile.update',
  'profile.change-password',
  'system.settings.view',
  'system.settings.update',
];

export const MANAGER_DEPARTMENT_BY_ROLE = {
  'ppic-manager': 'PPIC',
  'engineering-manager': 'ENGINEERING',
  'logistic-manager': 'LOGISTIC',
  'production-manager': 'PRODUCTION',
};

export const MANAGER_STAFF_ROLE_BY_ROLE = {
  'ppic-manager': 'ppic-staff',
  'engineering-manager': 'engineering-staff',
  'logistic-manager': 'logistic-staff',
  'production-manager': 'production-staff',
};

export const ROLE_PERMISSIONS = {
  administrator: [...PERMISSIONS],
  'ppic-manager': [
    'dashboard.view', 'users.view', 'users.view-details', 'users.create',
    'users.update', 'users.activate', 'users.deactivate', 'users.reset-password',
  ],
  'ppic-staff': ['dashboard.view', 'profile.view', 'profile.update', 'profile.change-password'],
  'sales-admin': ['dashboard.view', 'profile.view', 'profile.update', 'profile.change-password'],
  'engineering-manager': [
    'dashboard.view', 'users.view', 'users.view-details', 'users.create',
    'users.update', 'users.activate', 'users.deactivate', 'users.reset-password',
  ],
  'engineering-staff': ['dashboard.view', 'profile.view', 'profile.update', 'profile.change-password'],
  'logistic-manager': [
    'dashboard.view', 'users.view', 'users.view-details', 'users.create',
    'users.update', 'users.activate', 'users.deactivate', 'users.reset-password',
  ],
  'logistic-staff': ['dashboard.view', 'profile.view', 'profile.update', 'profile.change-password'],
  'production-manager': [
    'dashboard.view', 'users.view', 'users.view-details', 'users.create',
    'users.update', 'users.activate', 'users.deactivate', 'users.reset-password',
  ],
  'production-staff': ['dashboard.view', 'profile.view', 'profile.update', 'profile.change-password'],
};
