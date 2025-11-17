import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "CES Evaluation", description: "Committee evaluation form" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><div className="max-w-6xl mx-auto p-6">{children}</div></body></html>);
}
