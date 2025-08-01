export type Department =
  | 'Waste Management'
  | 'Roads & Lights'
  | 'Bees/Wildlife'
  | 'Water & Drainage'
  | 'Safety'
  | 'Other'

export interface DepartmentUser {
  id: string
  email: string
  department: Department
  name: string
  role: 'admin' | 'department'
}

export interface DepartmentStats {
  totalReports: number
  pendingReports: number
  inProgressReports: number
  resolvedReports: number
  averageResolutionTime: number
}
