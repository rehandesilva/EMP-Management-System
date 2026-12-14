import mongoose, { Schema, Model } from "mongoose";

export interface IAttendanceDoc {
  id: string;
  employeeId: string;
  date: string;
  status: "present" | "absent" | "half-day" | "leave";
  checkIn?: string;
  checkOut?: string;
  notes?: string;
  updatedAt: string;
}

const AttendanceSchema = new Schema<IAttendanceDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    employeeId: { type: String, required: true, index: true },
    date: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["present", "absent", "half-day", "leave"],
      required: true,
    },
    checkIn: { type: String, default: "" },
    checkOut: { type: String, default: "" },
    notes: { type: String, default: "" },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export const AttendanceModel: Model<IAttendanceDoc> =
  mongoose.models.Attendance ||
  mongoose.model<IAttendanceDoc>("Attendance", AttendanceSchema);
