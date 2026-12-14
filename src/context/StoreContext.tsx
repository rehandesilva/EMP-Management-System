"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AttendanceRecord,
  AttendanceStatus,
  Employee,
  SalaryRecord,
  SalaryStatus,
  StorageMode,
} from "@/types";
import {
  calculateSalaryForEmployee,
  createSeedData,
  getLocalAttendance,
  getLocalEmployees,
  getLocalSalaries,
  isStoreInitialized,
  markStoreInitialized,
  setLocalAttendance,
  setLocalEmployees,
  setLocalSalaries,
} from "@/lib/storage";

interface StoreContextValue {
  employees: Employee[];
  attendance: AttendanceRecord[];
  salaries: SalaryRecord[];
  storageMode: StorageMode;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  saveEmployee: (
    data: Omit<Employee, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => Promise<Employee>;
  deleteEmployee: (id: string) => Promise<void>;
  markAttendance: (params: {
    employeeId: string;
    date: string;
    status: AttendanceStatus;
    checkIn?: string;
    checkOut?: string;
    notes?: string;
  }) => Promise<void>;
  markBulkAttendance: (
    date: string,
    status: AttendanceStatus,
    employeeIds?: string[]
  ) => Promise<void>;
  generateSalary: (params: {
    employeeId: string;
    month: string;
    workingDays: number;
    bonus?: number;
    deductions?: number;
  }) => Promise<SalaryRecord | null>;
  generateAllSalaries: (month: string, workingDays: number) => Promise<number>;
  toggleSalaryStatus: (id: string) => Promise<void>;
  deleteSalary: (id: string) => Promise<void>;
  syncWithMongo: () => Promise<boolean>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const syncWithMongo = useCallback(async (): Promise<boolean> => {
    setIsSyncing(true);
    try {
      const healthRes = await fetch("/api/health");
      const health = await healthRes.json();

      if (!health.mongodb) {
        setStorageMode("local");
        return false;
      }

      setStorageMode("mongodb");

      const [empRes, attRes, salRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/attendance"),
        fetch("/api/salaries"),
      ]);

      const [empJson, attJson, salJson] = await Promise.all([
        empRes.json(),
        attRes.json(),
        salRes.json(),
      ]);

      const remoteEmps: Employee[] = empJson.data ?? [];
      const remoteAtt: AttendanceRecord[] = attJson.data ?? [];
      const remoteSals: SalaryRecord[] = salJson.data ?? [];

      const localEmps = getLocalEmployees();
      const localAtt = getLocalAttendance();
      const localSals = getLocalSalaries();

      if (remoteEmps.length > 0 || remoteAtt.length > 0 || remoteSals.length > 0) {
        // MongoDB has data -> update localStorage cache
        setEmployees(remoteEmps);
        setAttendance(remoteAtt);
        setSalaries(remoteSals);
        setLocalEmployees(remoteEmps);
        setLocalAttendance(remoteAtt);
        setLocalSalaries(remoteSals);
        markStoreInitialized();
      } else if (localEmps.length > 0 || localAtt.length > 0 || localSals.length > 0) {
        // MongoDB is empty, push localStorage data to MongoDB
        await Promise.all([
          localEmps.length > 0
            ? fetch("/api/employees", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localEmps),
              })
            : Promise.resolve(),
          localAtt.length > 0
            ? fetch("/api/attendance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localAtt),
              })
            : Promise.resolve(),
          localSals.length > 0
            ? fetch("/api/salaries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(localSals),
              })
            : Promise.resolve(),
        ]);
      }

      setLastSyncedAt(new Date().toISOString());
      return true;
    } catch {
      setStorageMode("local");
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateAndSync() {
      await Promise.resolve();
      if (cancelled) return;

      let localEmps = getLocalEmployees();
      let localAtt = getLocalAttendance();
      const localSals = getLocalSalaries();

      if (!isStoreInitialized() && localEmps.length === 0) {
        const seed = createSeedData();
        localEmps = seed.employees;
        localAtt = seed.attendance;
        setLocalEmployees(localEmps);
        setLocalAttendance(localAtt);
        markStoreInitialized();
      }

      setEmployees(localEmps);
      setAttendance(localAtt);
      setSalaries(localSals);

      await syncWithMongo();
    }

    void hydrateAndSync();

    return () => {
      cancelled = true;
    };
  }, [syncWithMongo]);

  const saveEmployee = useCallback(
    async (
      data: Omit<Employee, "id" | "createdAt" | "updatedAt"> & { id?: string }
    ): Promise<Employee> => {
      const now = new Date().toISOString();
      const existing = data.id
        ? employees.find((e) => e.id === data.id)
        : undefined;

      const record: Employee = {
        ...data,
        id: existing?.id ?? `emp_${Date.now()}`,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      const next = existing
        ? employees.map((e) => (e.id === record.id ? record : e))
        : [record, ...employees];

      setEmployees(next);
      setLocalEmployees(next);

      try {
        const res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }

      return record;
    },
    [employees]
  );

  const deleteEmployee = useCallback(
    async (id: string) => {
      const next = employees.filter((e) => e.id !== id);
      setEmployees(next);
      setLocalEmployees(next);

      try {
        const res = await fetch(`/api/employees?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }
    },
    [employees]
  );

  const markAttendance = useCallback(
    async (params: {
      employeeId: string;
      date: string;
      status: AttendanceStatus;
      checkIn?: string;
      checkOut?: string;
      notes?: string;
    }) => {
      const now = new Date().toISOString();
      const id = `att_${params.employeeId}_${params.date}`;
      const record: AttendanceRecord = {
        id,
        employeeId: params.employeeId,
        date: params.date,
        status: params.status,
        checkIn: params.checkIn ?? "",
        checkOut: params.checkOut ?? "",
        notes: params.notes ?? "",
        updatedAt: now,
      };

      const exists = attendance.some(
        (a) => a.employeeId === params.employeeId && a.date === params.date
      );
      const next = exists
        ? attendance.map((a) =>
            a.employeeId === params.employeeId && a.date === params.date
              ? record
              : a
          )
        : [record, ...attendance];

      setAttendance(next);
      setLocalAttendance(next);

      try {
        const res = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }
    },
    [attendance]
  );

  const markBulkAttendance = useCallback(
    async (date: string, status: AttendanceStatus, employeeIds?: string[]) => {
      const now = new Date().toISOString();
      const targetEmployees = employeeIds
        ? employees.filter((e) => employeeIds.includes(e.id))
        : employees.filter((e) => e.status === "active");

      const newRecords: AttendanceRecord[] = targetEmployees.map((emp) => ({
        id: `att_${emp.id}_${date}`,
        employeeId: emp.id,
        date,
        status,
        checkIn: status === "present" || status === "half-day" ? "09:30" : "",
        checkOut: status === "present" ? "18:00" : status === "half-day" ? "13:30" : "",
        notes: "",
        updatedAt: now,
      }));

      const recordMap = new Map(
        attendance.map((a) => [`${a.employeeId}_${a.date}`, a])
      );
      for (const rec of newRecords) {
        recordMap.set(`${rec.employeeId}_${rec.date}`, rec);
      }
      const next = Array.from(recordMap.values());

      setAttendance(next);
      setLocalAttendance(next);

      try {
        const res = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newRecords),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }
    },
    [attendance, employees]
  );

  const generateSalary = useCallback(
    async (params: {
      employeeId: string;
      month: string;
      workingDays: number;
      bonus?: number;
      deductions?: number;
    }): Promise<SalaryRecord | null> => {
      const emp = employees.find((e) => e.id === params.employeeId);
      if (!emp) return null;

      const existing = salaries.find(
        (s) => s.employeeId === params.employeeId && s.month === params.month
      );

      const slip = calculateSalaryForEmployee({
        employee: emp,
        attendance,
        month: params.month,
        workingDays: params.workingDays,
        bonus: params.bonus ?? 0,
        deductions: params.deductions ?? 0,
        existingSalary: existing,
      });

      const next = existing
        ? salaries.map((s) => (s.id === slip.id ? slip : s))
        : [slip, ...salaries];

      setSalaries(next);
      setLocalSalaries(next);

      try {
        const res = await fetch("/api/salaries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(slip),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }

      return slip;
    },
    [attendance, employees, salaries]
  );

  const generateAllSalaries = useCallback(
    async (month: string, workingDays: number): Promise<number> => {
      const activeEmps = employees.filter((e) => e.status === "active");
      const generated: SalaryRecord[] = activeEmps.map((emp) => {
        const existing = salaries.find(
          (s) => s.employeeId === emp.id && s.month === month
        );
        return calculateSalaryForEmployee({
          employee: emp,
          attendance,
          month,
          workingDays,
          bonus: existing?.bonus ?? 0,
          deductions: existing?.deductions ?? 0,
          existingSalary: existing,
        });
      });

      const salaryMap = new Map(
        salaries.map((s) => [`${s.employeeId}_${s.month}`, s])
      );
      for (const slip of generated) {
        salaryMap.set(`${slip.employeeId}_${slip.month}`, slip);
      }
      const next = Array.from(salaryMap.values());

      setSalaries(next);
      setLocalSalaries(next);

      try {
        const res = await fetch("/api/salaries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(generated),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }

      return generated.length;
    },
    [attendance, employees, salaries]
  );

  const toggleSalaryStatus = useCallback(
    async (id: string) => {
      const target = salaries.find((s) => s.id === id);
      if (!target) return;

      const nextStatus: SalaryStatus =
        target.status === "paid" ? "pending" : "paid";
      const paidAt = nextStatus === "paid" ? new Date().toISOString() : "";

      const next = salaries.map((s) =>
        s.id === id ? { ...s, status: nextStatus, paidAt } : s
      );
      setSalaries(next);
      setLocalSalaries(next);

      try {
        const res = await fetch("/api/salaries", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status: nextStatus, paidAt }),
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }
    },
    [salaries]
  );

  const deleteSalary = useCallback(
    async (id: string) => {
      const next = salaries.filter((s) => s.id !== id);
      setSalaries(next);
      setLocalSalaries(next);

      try {
        const res = await fetch(`/api/salaries?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (res.ok) setStorageMode("mongodb");
      } catch {
        setStorageMode("local");
      }
    },
    [salaries]
  );

  return (
    <StoreContext.Provider
      value={{
        employees,
        attendance,
        salaries,
        storageMode,
        isSyncing,
        lastSyncedAt,
        saveEmployee,
        deleteEmployee,
        markAttendance,
        markBulkAttendance,
        generateSalary,
        generateAllSalaries,
        toggleSalaryStatus,
        deleteSalary,
        syncWithMongo,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
