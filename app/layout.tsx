import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata: Metadata = {
  title: "COSS Emerging Scholars | 2027–28 Faculty Review",
  description: "COSS Emerging Scholars faculty application review.",
  robots: { index: false, follow: false }
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <header className="mast"><div className="mast-inner">
      <Link href="/">College of Social Sciences</Link><span>Committee review</span>
    </div></header>
    <div className="shell">{children}</div>
  </body></html>;
}
