import { AttendanceRecord, Employee, SalaryRecord } from "@/types";

const KEYS = {
  employees: "emp_sys_employees",
  attendance: "emp_sys_attendance",
  salaries: "emp_sys_salaries",
  initialized: "emp_sys_initialized",
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getLocalEmployees(): Employee[] {
  if (typeof window === "undefined") return [];
  return safeParse<Employee[]>(localStorage.getItem(KEYS.employees), []);
}

export function setLocalEmployees(employees: Employee[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.employees, JSON.stringify(employees));
}

export function getLocalAttendance(): AttendanceRecord[] {
  if (typeof window === "undefined") return [];
  return safeParse<AttendanceRecord[]>(localStorage.getItem(KEYS.attendance), []);
}

export function setLocalAttendance(records: AttendanceRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.attendance, JSON.stringify(records));
}

export function getLocalSalaries(): SalaryRecord[] {
  if (typeof window === "undefined") return [];
  return safeParse<SalaryRecord[]>(localStorage.getItem(KEYS.salaries), []);
}

export function setLocalSalaries(salaries: SalaryRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.salaries, JSON.stringify(salaries));
}

export function isStoreInitialized(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(KEYS.initialized) === "true";
}

export function markStoreInitialized(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.initialized, "true");
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthString(): string {
  return getTodayDateString().slice(0, 7);
}

/**
 * Calculate a monthly salary slip for an employee based on their attendance records.
 */
export function calculateSalaryForEmployee(params: {
  employee: Employee;
  attendance: AttendanceRecord[];
  month: string; // YYYY-MM
  workingDays: number;
  bonus?: number;
  deductions?: number;
  existingSalary?: SalaryRecord;
}): SalaryRecord {
  const {
    employee,
    attendance,
    month,
    workingDays,
    bonus = 0,
    deductions = 0,
    existingSalary,
  } = params;

  const monthRecords = attendance.filter(
    (r) => r.employeeId === employee.id && r.date.startsWith(month)
  );

  let presentDays = 0;
  let halfDays = 0;
  let leaveDays = 0;
  let absentDays = 0;

  for (const rec of monthRecords) {
    if (rec.status === "present") presentDays += 1;
    else if (rec.status === "half-day") halfDays += 1;
    else if (rec.status === "leave") leaveDays += 1;
    else if (rec.status === "absent") absentDays += 1;
  }

  const effectiveDays = presentDays + leaveDays + halfDays * 0.5;
  const safeWorkingDays = Math.max(1, workingDays);
  const ratio = Math.min(effectiveDays / safeWorkingDays, 1);
  const earnedSalary = Math.round(employee.baseSalary * ratio);
  const netSalary = Math.max(0, earnedSalary + bonus - deductions);

  return {
    id: existingSalary?.id ?? `sal_${employee.id}_${month}`,
    employeeId: employee.id,
    employeeName: employee.name,
    employeeCode: employee.employeeCode,
    department: employee.department,
    month,
    baseSalary: employee.baseSalary,
    workingDays: safeWorkingDays,
    presentDays,
    halfDays,
    leaveDays,
    absentDays,
    effectiveDays,
    earnedSalary,
    bonus,
    deductions,
    netSalary,
    status: existingSalary?.status ?? "pending",
    paidAt: existingSalary?.paidAt,
    generatedAt: new Date().toISOString(),
  };
}

export function createSeedData(): {
  employees: Employee[];
  attendance: AttendanceRecord[];
} {
  const today = getTodayDateString();
  const now = new Date().toISOString();

  const employees: Employee[] = [
    {
      id: "emp_101",
      employeeCode: "EMP-101",
      name: "Aarav Sharma",
      telephone: "0771234567",
      address: "42 Galle Road, Colombo 03",
      email: "aarav.sharma@company.com",
      department: "Engineering",
      role: "Senior Developer",
      baseSalary: 125000,
      joiningDate: "2024-03-15",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "emp_102",
      employeeCode: "EMP-102",
      name: "Priya Patel",
      telephone: "0712345678",
      address: "18 Kandy Road, Peradeniya",
      email: "priya.patel@company.com",
      department: "Design",
      role: "UI/UX Designer",
      baseSalary: 95000,
      joiningDate: "2024-07-01",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "emp_103",
      employeeCode: "EMP-103",
      name: "Rohan Verma",
      telephone: "0763456789",
      address: "75 Negombo Road, Wattala",
      email: "rohan.verma@company.com",
      department: "Operations",
      role: "Operations Lead",
      baseSalary: 85000,
      joiningDate: "2023-11-10",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "emp_104",
      employeeCode: "EMP-104",
      name: "Neha Gupta",
      telephone: "0754567890",
      address: "102 Havelock Road, Colombo 05",
      email: "neha.gupta@company.com",
      department: "HR",
      role: "HR Manager",
      baseSalary: 110000,
      joiningDate: "2024-01-20",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const attendance: AttendanceRecord[] = [
    {
      id: `att_emp_101_${today}`,
      employeeId: "emp_101",
      date: today,
      status: "present",
      checkIn: "09:15",
      checkOut: "18:10",
      updatedAt: now,
    },
    {
      id: `att_emp_102_${today}`,
      employeeId: "emp_102",
      date: today,
      status: "present",
      checkIn: "09:30",
      checkOut: "18:00",
      updatedAt: now,
    },
    {
      id: `att_emp_103_${today}`,
      employeeId: "emp_103",
      date: today,
      status: "half-day",
      checkIn: "09:45",
      checkOut: "13:30",
      notes: "Doctor appointment",
      updatedAt: now,
    },
  ];

  return { employees, attendance };
}
