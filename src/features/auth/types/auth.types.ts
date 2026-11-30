export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'STAFF' | 'AGENT';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export type SectorType = 'EDUCATION' | 'JOBS';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  allowedSectors?: SectorType[];
  canAccessAmigoFees?: boolean;
  canAccessCollegeFees?: boolean;
  canAccessGroupChat?: boolean;
  allowedBranches?: string[];
  menuPermissions?: Record<string, boolean> | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  user: SafeUser;
}
