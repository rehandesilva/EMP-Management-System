import mongoose, { Schema, Model } from "mongoose";

export interface IEmployeeDoc {
  id: string;
  employeeCode: string;
  name: string;
  telephone: string;
  address: string;
  email?: string;
  department: string;
  role: string;
  baseSalary: number;
  joiningDate: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

const EmployeeSchema = new Schema<IEmployeeDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    employeeCode: { type: String, required: true },
    name: { type: String, required: true },
    telephone: { type: String, default: "" },
    address: { type: String, default: "" },
    email: { type: String, default: "" },
    department: { type: String, default: "General" },
    role: { type: String, default: "Staff" },
    baseSalary: { type: Number, required: true, min: 0 },
    joiningDate: { type: String, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

export const EmployeeModel: Model<IEmployeeDoc> =
  mongoose.models.Employee || mongoose.model<IEmployeeDoc>("Employee", EmployeeSchema);
