import { Role, UserStatus } from '@/features/auth/types/auth.types';

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  role?: Role;
  status?: UserStatus;
  allowedSectors?: string[];
  canAccessAmigoFees?: boolean;
  canAccessCollegeFees?: boolean;
  canAccessGroupChat?: boolean;
  allowedBranches?: string[];
}

export interface UpdateUserDto {
  name?: string;
  phone?: string | null;
  allowedBranches?: string[];
}

export interface ChangeStatusDto {
  status: UserStatus;
}

export interface ChangeRoleDto {
  role: Role;
}

export interface QueryUsersDto {
  page?: number;
  limit?: number;
  role?: Role;
  status?: UserStatus;
  branch?: string;
  search?: string;
}
