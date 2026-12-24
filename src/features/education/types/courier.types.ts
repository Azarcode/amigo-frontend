export type CourierStatus =
  | 'DRAFT'
  | 'READY_TO_DISPATCH'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'RECEIVED_CONFIRMED'
  | 'DELIVERY_FAILED'
  | 'RETURNED';

export type MovementStatus =
  | 'PENDING'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'RECEIVED_CONFIRMED'
  | 'FAILED_RETURNED';

export const BATCH_DOCUMENT_OPTIONS = [
  '10th Certificate',
  'Plus Two Certificate',
  'Diploma Certificate',
  'GNM Certificate',
  'Mark Lists',
  'Transfer Certificate (TC)',
  'Migration Certificate',
  'Other Documents',
] as const;

export const COURIER_STATUS_OPTIONS: Array<{ value: CourierStatus; label: string }> = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'READY_TO_DISPATCH', label: 'Ready to Dispatch' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'RECEIVED_CONFIRMED', label: 'Received & Confirmed' },
  { value: 'DELIVERY_FAILED', label: 'Delivery Failed' },
  { value: 'RETURNED', label: 'Returned' },
];

export const MOVEMENT_STATUS_OPTIONS: Array<{ value: MovementStatus; label: string }> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'RECEIVED_CONFIRMED', label: 'Received & Confirmed' },
  { value: 'FAILED_RETURNED', label: 'Failed / Returned' },
];

export interface DocumentBatchStatusHistoryItem {
  id: string;
  dispatchGroupId: string;
  fromStatus?: CourierStatus | null;
  toStatus: CourierStatus;
  remarks?: string | null;
  changedById?: string | null;
  changedByName?: string | null;
  changedBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  createdAt: string;
}

export interface DocumentBatchMovementHistoryItem {
  id: string;
  movementId: string;
  fromStatus?: MovementStatus | null;
  toStatus: MovementStatus;
  fromLocation?: string | null;
  toLocation?: string | null;
  carriedBy?: string | null;
  remarks?: string | null;
  changedById?: string | null;
  changedByName?: string | null;
  changedBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  createdAt: string;
}

export interface DocumentBatchMovement {
  id: string;
  batchId: string;
  dispatchGroupId: string;
  stepOrder: number;
  fromLocation: string;
  toLocation: string;
  carriedBy?: string | null;
  dispatchDate?: string | null;
  destinationAddress?: string | null;
  status: MovementStatus;
  remarks?: string | null;
  supportingDocumentUrl?: string | null;
  supportingDocumentName?: string | null;
  appliesToAllInGroup: boolean;
  documentItemIds: string[];
  createdById?: string | null;
  createdByName?: string | null;
  createdBy?: { id: string; name: string; email: string; role: string } | null;
  updatedById?: string | null;
  updatedByName?: string | null;
  updatedBy?: { id: string; name: string; email: string; role: string } | null;
  history?: DocumentBatchMovementHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentBatchStudentItem {
  id: string;
  batchStudentId: string;
  documentName: string;
  specification?: string | null;
  remarks?: string | null;
  createdAt: string;
}

export interface DocumentBatchStudent {
  id: string;
  batchId: string;
  studentId: string;
  dispatchGroupId?: string | null;
  selectedDocuments: string[];
  otherDocuments?: string | null;
  remarks?: string | null;
  documentItems?: DocumentBatchStudentItem[];
  student: {
    id: string;
    studentId: string;
    name: string;
    courseSelected?: string | null;
    collegePreferred?: string | null;
    branch?: string | null;
    studyMode?: string | null;
    admissionStatus?: string | null;
    academicYear?: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DocumentBatchDispatchGroup {
  id: string;
  batchId: string;
  groupName: string;
  senderName?: string | null;
  sendingBranch?: string | null;
  courierPerson?: string | null;
  dispatchDate?: string | null;
  sentTo?: string | null;
  destinationAddress?: string | null;
  receiptUrl?: string | null;
  receiptFileName?: string | null;
  dispatchRemarks?: string | null;
  receivedBy?: string | null;
  receivedDate?: string | null;
  receivingConfirmation: boolean;
  proofOfReceiptUrl?: string | null;
  proofOfReceiptFileName?: string | null;
  receivingRemarks?: string | null;
  status: CourierStatus;
  createdById?: string | null;
  createdBy?: { id: string; name: string; email: string; role: string } | null;
  updatedBy?: { id: string; name: string; email: string; role: string } | null;
  statusHistory?: DocumentBatchStatusHistoryItem[];
  movements?: DocumentBatchMovement[];
  createdAt: string;
  updatedAt: string;
}

export interface DocumentBatch {
  id: string;
  batchName: string;
  sendingBranch: string;
  remarks?: string | null;
  createdById?: string | null;
  createdByName?: string | null;
  createdByLabel: string;
  createdBy?: { id: string; name: string; email: string; role: string } | null;
  totalStudents: number;
  batchStatus: CourierStatus;
  dispatchGroupCount: number;
  students: DocumentBatchStudent[];
  dispatchGroups: DocumentBatchDispatchGroup[];
  createdAt: string;
  updatedAt: string;
}

export interface BatchStudentSearchResult {
  id: string;
  studentId: string;
  name: string;
  alreadyAdded: boolean;
}
