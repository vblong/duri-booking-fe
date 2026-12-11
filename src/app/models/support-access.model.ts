import { StudioRole } from './studio-role-permission.model';

export interface SupportAccessUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Temporary support access of a moderator account to a studio.
 * The row is hard-deleted by the backend when the access expires or is revoked.
 */
export interface StudioSupportAccess {
  id: string;
  studioId: string;
  userId: string;
  studioRoleId: string;
  grantedBy?: string | null;
  expiresAt: string;
  note?: string | null;
  createdAt?: string;
  updatedAt?: string;
  user?: SupportAccessUser;
  grantor?: SupportAccessUser | null;
  StudioRole?: StudioRole;
}

export interface MySupportAccess {
  id: string;
  studioId: string;
  expiresAt: string;
  note?: string | null;
}

export interface ModeratorAccount {
  id: string;
  name: string;
  email: string;
}

export interface GrantSupportAccessInput {
  userId: string;
  expiresInDays: number;
  note?: string | null;
}
