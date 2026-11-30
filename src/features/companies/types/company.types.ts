export type CompanyStatus = 'ACTIVE' | 'INACTIVE' | 'BLACKLISTED';

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'INTERNSHIP'
  | 'CONTRACT'
  | 'REMOTE';

export type JobVacancyStatus = 'OPEN' | 'CLOSED' | 'ON_HOLD';

export type EmployeeStatus = 'ACTIVE' | 'PROBATION' | 'RESIGNED' | 'TERMINATED';

export interface CompanyVacancyItem {
  id: string;
  title: string;
  jobCategory?: string | null;
  description?: string | null;
  requiredQualification?: string | null;
  requiredExperience?: string | null;
  requiredSkills?: string | null;
  salaryRange?: string | null;
  location?: string | null;
  employmentType: EmploymentType;
  vacanciesCount: number;
  applicationDeadline?: string | null;
  status: JobVacancyStatus;
  applicantCount: number;
  createdAt: string;
}

export interface CompanyEmployeeItem {
  id: string;
  candidateId?: string | null;
  candidateName?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  designation: string;
  department?: string | null;
  joiningDate: string;
  status: EmployeeStatus;
  salary?: number | null;
  notes?: string | null;
  isPlacedViaCrm: boolean;
  createdAt: string;
}

export interface CompanyPlacementItem {
  id: string;
  candidateId: string;
  candidateName: string;
  designation: string;
  packageOffered?: number | null;
  placedDate: string;
  remarks?: string | null;
}

export interface CompanyActivityItem {
  id: string;
  action: string;
  description: string;
  performedBy?: { id: string; name: string } | null;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry?: string | null;
  companyType?: string | null;
  officialEmail?: string | null;
  contactNumber?: string | null;
  contactPerson?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country: string;
  description?: string | null;
  status: CompanyStatus;
  branch?: string | null;
  website?: string | null;
  createdById?: string | null;
  createdAt: string;
  updatedAt: string;

  vacancies?: CompanyVacancyItem[];
  employees?: CompanyEmployeeItem[];
  placements?: CompanyPlacementItem[];
  activities?: CompanyActivityItem[];
}

export interface QueryCompaniesParams {
  page?: number;
  limit?: number;
  search?: string;
  industry?: string;
  status?: CompanyStatus;
  branch?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateCompanyDto {
  name: string;
  industry?: string;
  companyType?: string;
  officialEmail?: string;
  contactNumber?: string;
  contactPerson?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  description?: string;
  website?: string;
  branch?: string;
  status?: CompanyStatus;
}

export interface UpdateCompanyDto {
  name?: string;
  industry?: string;
  companyType?: string;
  officialEmail?: string;
  contactNumber?: string;
  contactPerson?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  description?: string;
  website?: string;
  branch?: string;
  status?: CompanyStatus;
}

export interface CreateVacancyDto {
  title: string;
  jobCategory?: string;
  description?: string;
  requiredQualification?: string;
  requiredExperience?: string;
  requiredSkills?: string;
  salaryRange?: string;
  location?: string;
  employmentType?: EmploymentType;
  vacanciesCount?: number;
  applicationDeadline?: string;
  status?: JobVacancyStatus;
}

export interface UpdateVacancyDto {
  title?: string;
  jobCategory?: string;
  description?: string;
  requiredQualification?: string;
  requiredExperience?: string;
  requiredSkills?: string;
  salaryRange?: string;
  location?: string;
  employmentType?: EmploymentType;
  vacanciesCount?: number;
  applicationDeadline?: string;
  status?: JobVacancyStatus;
}

export interface AddEmployeeDto {
  candidateId?: string;
  name: string;
  phone: string;
  email?: string;
  designation: string;
  department?: string;
  joiningDate?: string;
  salary?: number;
  notes?: string;
  isPlacedViaCrm?: boolean;
}

export interface UpdateEmployeeDto {
  designation?: string;
  department?: string;
  status?: EmployeeStatus;
  salary?: number;
  notes?: string;
}
