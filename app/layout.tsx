import type { Metadata } from "next";
import "./globals.css";
import { CompanyDataProvider } from "@/features/data/company-data-provider";
export const metadata: Metadata = { title: "TheSun Command Center", description: "TheSun 외주 사업 운영 대시보드" };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="ko"><body><CompanyDataProvider>{children}</CompanyDataProvider></body></html>; }
