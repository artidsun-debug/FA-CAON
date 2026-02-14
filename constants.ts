import { Project, ProjectStatus, Material, Machine, Employee, Issue, FinancialRecord, SiteInspection, Quotation } from './types';

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'P001',
    name: 'โครงการหมู่บ้านจัดสรร The Arthur 1',
    customerName: 'คุณ นุชนาถ',
    startDate: '2023-10-01',
    endDate: '2024-10-01',
    contractValue: 50000000,
    status: ProjectStatus.IN_PROGRESS,
    progress: 44, // Calculated from tasks
    inspectionProgress: 40, // Visual inspection might be lower due to defects or delays
    budget: 40000000,
    expenses: 18500000,
    location: '13.805, 100.530',
    tasks: [
      { id: 'T1', name: 'งานเตรียมพื้นที่และเสาเข็ม', weight: 20, progress: 100 },
      { id: 'T2', name: 'งานโครงสร้างฐานรากและคาน', weight: 30, progress: 80 },
      { id: 'T3', name: 'งานสถาปัตยกรรม (ผนัง/พื้น)', weight: 30, progress: 0 },
      { id: 'T4', name: 'งานระบบไฟฟ้าและประปา', weight: 20, progress: 0 },
    ]
  },
  {
    id: 'P002',
    name: 'ปรับปรุงอาคารสำนักงานใหญ่',
    customerName: 'ธนาคารกรุงไทย',
    startDate: '2024-01-15',
    endDate: '2024-06-15',
    contractValue: 8500000,
    status: ProjectStatus.DELAYED,
    progress: 30,
    inspectionProgress: 35,
    budget: 6000000,
    expenses: 2500000,
    location: '13.736, 100.550',
    tasks: [
       { id: 'T1', name: 'รื้อถอนและขนย้าย', weight: 15, progress: 100 },
       { id: 'T2', name: 'งานตกแต่งภายใน', weight: 45, progress: 20 },
       { id: 'T3', name: 'งานระบบปรับอากาศ', weight: 40, progress: 15 },
    ]
  },
  {
    id: 'P003',
    name: 'ก่อสร้างโกดังสินค้าบางนา',
    customerName: 'Logistics Pro',
    startDate: '2024-03-01',
    endDate: '2024-12-31',
    contractValue: 12000000,
    status: ProjectStatus.PLANNING,
    progress: 0,
    inspectionProgress: 0,
    budget: 9000000,
    expenses: 50000,
    location: '13.668, 100.634',
    tasks: []
  },
];

export const MOCK_MATERIALS: Material[] = [
  { id: 'M001', name: 'ปูนซีเมนต์ปอร์ตแลนด์', category: 'Construction', quantity: 500, unit: 'ถุง', minThreshold: 100 },
  { id: 'M002', name: 'ทรายหยาบ', category: 'Construction', quantity: 200, unit: 'คิว', minThreshold: 50 },
  { id: 'M003', name: 'หินเบอร์ 1', category: 'Construction', quantity: 150, unit: 'คิว', minThreshold: 40 },
  { id: 'M004', name: 'สายไฟ THW 2.5 sq.mm', category: 'Electrical', quantity: 50, unit: 'ม้วน', minThreshold: 10 },
  { id: 'M005', name: 'ท่อ PVC 1/2 นิ้ว (ประปา)', category: 'Plumbing', quantity: 200, unit: 'เส้น', minThreshold: 50 },
  { id: 'M006', name: 'ท่อ PVC 2 นิ้ว (น้ำทิ้ง)', category: 'Plumbing', quantity: 100, unit: 'เส้น', minThreshold: 30 },
];

export const MOCK_MACHINES: Machine[] = [
  { id: 'EQ001', name: 'รถแม็คโคร PC-200', type: 'Heavy', status: 'In Use', assignedProject: 'P001' },
  { id: 'EQ002', name: 'รถเครน 25 ตัน', type: 'Heavy', status: 'Available' },
  { id: 'EQ003', name: 'นั่งร้านเหล็ก (ชุด)', type: 'Light', status: 'In Use', assignedProject: 'P002' },
  { id: 'EQ004', name: 'บันไดอลูมิเนียม 5 เมตร', type: 'Light', status: 'Available' },
];

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'E001', name: 'สมชาย ใจดี', role: 'โฟร์แมน', skillLevel: 'Senior', trainingStatus: 'Up to Date', accommodation: 'บ้านพักโซน A' },
  { id: 'E002', name: 'สมศักดิ์ ขยัน', role: 'ช่างก่อสร้าง', skillLevel: 'Mid', trainingStatus: 'Needs Training', accommodation: 'บ้านพักโซน B' },
  { id: 'E003', name: 'วิชัย ช่างไฟ', role: 'ช่างไฟฟ้า', skillLevel: 'Senior', trainingStatus: 'Up to Date', accommodation: 'ไม่ระบุ' },
];

export const MOCK_ISSUES: Issue[] = [
  { id: 'I001', projectId: 'P001', description: 'ฝนตกหนัก น้ำท่วมหลุมตอม่อ', severity: 'High', status: 'Open', reportedDate: '2024-05-20' },
  { id: 'I002', projectId: 'P002', description: 'วัสดุกระเบื้องส่งล่าช้า', severity: 'Medium', status: 'Resolved', reportedDate: '2024-04-10' },
];

export const MOCK_FINANCE: FinancialRecord[] = [
  { id: 'F001', projectId: 'P001', type: 'Income', category: 'งวดงานที่ 1', amount: 5000000, date: '2023-11-01', referenceDoc: 'INV-001' },
  { id: 'F002', projectId: 'P001', type: 'Expense', category: 'ค่าวัสดุ', amount: 1200000, date: '2023-11-05', referenceDoc: 'RCP-554' },
  { id: 'F003', projectId: 'P002', type: 'Income', category: 'เงินมัดจำ', amount: 1000000, date: '2024-01-15', referenceDoc: 'INV-002' },
];

export const MOCK_INSPECTIONS: SiteInspection[] = [
  {
    id: 'INS001',
    projectId: 'P001',
    date: '2024-05-20',
    inspectorName: 'วิศวกร คุมงาน',
    progressRating: 40,
    dailyTasks: [
      { id: 'DT1', description: 'ตรวจสอบแนวเสาเข็ม ต้นที่ 1-10', status: 'Complete' },
      { id: 'DT2', description: 'ผูกเหล็กคานชั้น 1 โซน A', status: 'In Progress' }
    ],
    images: [], // In a real app, these would be URLs
    notes: 'พบปัญหาน้ำขังเล็กน้อยในหลุมที่ 3 สั่งการให้สูบออกแล้ว'
  }
];

export const MOCK_QUOTATIONS: Quotation[] = [
  {
    id: 'Q001',
    projectId: 'P001',
    documentNo: '202560944',
    date: '11/6/2025',
    customerName: 'คุณ นุชนาถ',
    customerAddress: '',
    customerTel: '086-304-3124',
    projectDetail: 'Built-in',
    items: [
      { id: '1', no: '1', description: 'bulit-in ห้องรับแขก Living Room', quantity: 0, width: 0, length: 0, materialCost: 0, laborCost: 0, isHeader: true },
      { id: '1.1', no: '1.1', description: 'กรุผนังหลัง TV ปิดลามิเนต และฝังสแตนเลสสีทอง ชุดตู้', quantity: 1, width: 2.85, length: 2.59, materialCost: 2200, laborCost: 2500 },
      { id: '1.2', no: '1.2', description: 'รื้อผนังเก่าและทำประตูซ่อนรางเลื่อนเดี่ยว ขนาด 150 ซม.', quantity: 1, width: 4.35, length: 2.59, materialCost: 2600, laborCost: 2550 },
      { id: '1.3', no: '1.3', description: 'รื้อถอนเคาน์เตอร์ครัวเก่าและบิ้วอินเคาน์เตอร์ครัว(ไม่รวมค่า top หิน)', quantity: 1, width: 3.7, length: 2.39, materialCost: 3500, laborCost: 3500 },
      { id: '1.4', no: '1.4', description: 'งานบิ้วอินตู้วางรองเท้า', quantity: 1, width: 0.6, length: 2.39, materialCost: 2500, laborCost: 2800 },
      { id: '1.5', no: '1.5', description: 'กรุผนังลายหินอ่อน หลังโต๊ะทำงาน', quantity: 1, width: 1.96, length: 2.59, materialCost: 1860, laborCost: 2500 },
      { id: '2', no: '2', description: 'built-in ห้องนอน Bed room', quantity: 0, width: 0, length: 0, materialCost: 0, laborCost: 0, isHeader: true },
      { id: '2.1', no: '2.1', description: 'ตู้เสื้อผ้า ขนาด 150 ซม. (ความกว้างถึงขอบฝ้า)', quantity: 1, width: 1.5, length: 2.59, materialCost: 4200, laborCost: 3800 },
      { id: '2.3', no: '2.3', description: 'บิ้วอินผนังหลังเตียงนอน', quantity: 1, width: 2.7, length: 2.39, materialCost: 1860, laborCost: 2500 },
      { id: '3', no: '3', description: 'งานปรับปรุง', quantity: 0, width: 0, length: 0, materialCost: 0, laborCost: 0, isHeader: true },
      { id: '3.1', no: '3.1', description: 'งานเปลี่ยนกระเบื้องทางออกระเบียงเป็นกระเบื้องgranito', quantity: 1, width: 0, length: 0, materialCost: 0, laborCost: 12000 },
    ],
    remarks: '1.ราคานี้รวมค่าวัสดุอุปกรณ์ไว้หมดแล้ว (ไม่รวมprop เฟอร์นิเจอร์ลอยตัว เตียงที่นอน โคมไฟ)\n2. เวลาการทำงานประมาณ 60 วัน\n3.การชำระเงินแบ่งเป็น 4 งวด งวดละ 50% , 20%, 20% และ10% ตามลำดับ',
    discount: 5564.91
  }
];