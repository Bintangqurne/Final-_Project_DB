// Utility functions for authentication and role checking

export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
};

export const getRoles = (): string[] => {
  const rolesStr = getCookie('roles');
  if (!rolesStr) return [];
  // Roles disimpan sebagai comma-separated string
  return rolesStr.split(',').filter(role => role.trim());
};

export const getUser = () => {
  const userStr = getCookie('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const isAdmin = (): boolean => {
  const roles = getRoles();
  return roles.includes('admin') || roles.includes('superadmin');
};

export const isStaff = (): boolean => {
  const roles = getRoles();
  return roles.includes('staff') || roles.includes('admin') || roles.includes('superadmin');
};

export const isCustomer = (): boolean => {
  const roles = getRoles();
  return roles.includes('customer') || roles.length === 0;
};

export const logout = () => {
  if (typeof document === 'undefined') return;
  document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'roles=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
};
