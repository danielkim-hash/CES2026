import Link from "next/link";
import Access from "@/components/Access";
import { hasAccess } from "@/lib/access";
import { getApplicants } from "@/lib/sheets";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: { access?: string } }) {
  if (!hasAccess()) return <Access path="/" retry={searchParams.access === "retry"} />;
  const people = await getApplicants();
  return <main>
    <div className="intro"><p className="eyebrow">2027–28 faculty applications</p><h1>Emerging Scholars</h1>
      <p>Select an application to read the proposal and complete its review.</p></div>
    <div className="section-heading"><h2>Faculty applications</h2><span>{people.length} applicants</span></div>
    <div className="roster">{people.map(person => <Link className="roster-entry" prefetch={false} key={person.applicantKey} href={'/applicant/' + person.row}>
      <div><p className="department">{person.Department}</p><h3>{person["Applicant Name"]}</h3>
      <p className="project-title">{person["Project Title"]}</p></div><span className="arrow" aria-hidden="true">↗</span>
    </Link>)}</div>
  </main>;
}
