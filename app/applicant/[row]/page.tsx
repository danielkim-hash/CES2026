import { getApplicantByRow, RUBRIC } from "@/lib/sheets";
import EvaluationForm from "./ui";
export default async function ApplicantPage({ params }: { params: { row: string } }){
  const row=parseInt(params.row,10); const applicant=await getApplicantByRow(row);
  if(!applicant) return <div className="card">Applicant not found.</div>;
  return <EvaluationForm applicant={applicant as any} rubric={RUBRIC}/>;
}
