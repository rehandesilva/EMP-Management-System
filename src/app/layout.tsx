import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

export const metadata: Metadata = {
  title: "EMPulse — Employee Attendance & Salary Management",
  description:
    "Employee attendance tracking and payroll management powered by Next.js, MongoDB, and LocalStorage.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
