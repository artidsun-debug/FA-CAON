export enum ProjectStatus {
  PLANNING = 'Planning',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  DELAYED = 'Delayed',
  CANCELLED = 'Cancelled'
}

export interface ProjectTask {
  id: string;
  name: string;
  weight: number; // Percentage weight of total project (0-100)
  progress: number; // Completion percentage of this specific task (0-100)
}

export interface Project {
  id: string;
  name: string;
  customerName: string;
  startDate: string;
  endDate: string;
  contractValue: number;
  status: ProjectStatus;
  progress: number; // 0-100 (Calculated from tasks - Scope of Work)
  inspectionProgress?: number; // 0-100 (Manual entry from Site Inspection)
  budget: number;
  expenses: number;
  location: string; // Coordinates (lat, long)
  tasks?: ProjectTask[];
}

export interface Issue {
  id: string;
  projectId: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Resolved';
  reportedDate: string;
}

export interface DailyTask {
  id: string;
  description: string;
  status: 'Complete' | 'In Progress' | 'Pending';
}

export interface SiteInspection {
  id: string;
  projectId: string;
  date: string;
  inspectorName: string;
  progressRating: number; // 0-100% evaluation for that day
  dailyTasks: DailyTask[];
  images: string[]; // Array of image URLs or Base64 strings
  notes: string;
}

export interface Material {
  id: string;
  name: string;
  category: 'Construction' | 'Electrical' | 'Plumbing';
  quantity: number;
  unit: string;
  minThreshold: number;
}

export interface Machine {
  id: string;
  name: string;
  type: 'Heavy' | 'Light';
  status: 'Available' | 'In Use' | 'Maintenance';
  assignedProject?: string;
}

export interface FinancialRecord {
  id: string;
  projectId: string;
  type: 'Income' | 'Expense';
  category: string;
  amount: number;
  date: string;
  referenceDoc: string; // Quote No. or Receipt No.
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  skillLevel: string;
  trainingStatus: 'Up to Date' | 'Needs Training';
  accommodation: string;
}

export interface QuotationItem {
  id: string;
  no: string; // 1, 1.1, 1.2
  description: string;
  quantity: number;
  width: number;
  length: number;
  materialCost: number; // Per unit (sqm usually)
  laborCost: number; // Per unit
  isHeader?: boolean; // If true, only show description
}

export interface Quotation {
  id: string;
  projectId: string;
  documentNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  customerTaxId?: string;
  customerTel?: string;
  projectDetail: string;
  items: QuotationItem[];
  remarks: string;
  discount: number;
}