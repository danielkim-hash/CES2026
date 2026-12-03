import { notFound } from "next/navigation";
import Access from "@/components/Access";
import { hasAccess } from "@/lib/access";
import { getApplicantByRow } from "@/lib/sheets";
import EvaluationForm from "./ui";
export const dynamic = "force-dynamic";
export default async function ApplicantPage({ params, searchParams }: { params: { row: string }; searchParams: { access?: string } }) {
  if (!hasAccess()) return <Access path={'/applicant/' + params.row} retry={searchParams.access === "retry"} />;
  const applicant = await getApplicantByRow(Number(params.row));
  if (!applicant) notFound();
  return <EvaluationForm key={applicant.applicantKey} applicant={applicant} />;
}
