import mongoose, { Schema, Model } from "mongoose";

export interface ISalaryDoc {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  month: string;
  baseSalary: number;
  workingDays: number;
  presentDays: number;
  halfDays: number;
  leaveDays: number;
  absentDays: number;
  effectiveDays: number;
  earnedSalary: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  status: "pending" | "paid";
  paidAt?: string;
  generatedAt: string;
}

const SalarySchema = new Schema<ISalaryDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    employeeId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    employeeCode: { type: String, required: true },
    department: { type: String, required: true },
    month: { type: String, required: true, index: true },
    baseSalary: { type: Number, required: true },
    workingDays: { type: Number, required: true },
    presentDays: { type: Number, required: true },
    halfDays: { type: Number, required: true },
    leaveDays: { type: Number, required: true },
    absentDays: { type: Number, required: true },
    effectiveDays: { type: Number, required: true },
    earnedSalary: { type: Number, required: true },
    bonus: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netSalary: { type: Number, required: true },
    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    paidAt: { type: String, default: "" },
    generatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

SalarySchema.index({ employeeId: 1, month: 1 }, { unique: true });

export const SalaryModel: Model<ISalaryDoc> =
  mongoose.models.Salary || mongoose.model<ISalaryDoc>("Salary", SalarySchema);
