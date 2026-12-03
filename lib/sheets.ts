import { CYCLE, type Recommendation } from "./rubric";

export type Applicant = {
  row: number;
  applicantKey: string;
  "Applicant Name": string;
  Department: string;
  Email: string;
  Rank: string;
  Pronouns: string;
  "Project Type": string;
  "Project Status": string;
  Duration: string;
  "IRB Required": string;
  "IRB Documentation": string;
  "Project Title": string;
  Keywords: string;
  "Project Description": string;
  "Mentorship Philosophy": string;
  "Student Recruitment": string;
  "Preferred Qualifications": string;
  "Required Qualifications": string;
  "Student Skillsets Gained": string;
};

async function callScript(action: string, payload: Record<string, unknown> = {}) {
  const url = process.env.APPS_SCRIPT_URL;
  const token = process.env.APPS_SCRIPT_TOKEN;
  if (!url || !token) throw new Error("Set the 2027 Apps Script connection.");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, action, token, cycle: CYCLE }),
    cache: "no-store"
  });
  if (!res.ok) throw new Error("The review workbook is unavailable.");
  const json = await res.json();
  if (!json.ok || json.cycle !== CYCLE) throw new Error("Check the 2027 Apps Script deployment and workbook.");
  return json;
}

export async function getApplicants(): Promise<Applicant[]> {
  const { data } = await callScript("applicants");
  if (!Array.isArray(data)) throw new Error("Could not load applications.");
  return data;
}
export async function getApplicantByRow(row: number) {
  return (await getApplicants()).find(person => person.row === row);
}

export type Submission = {
  applicantRow: number;
  applicantKey: string;
  reviewer: string;
  recommendation: Recommendation;
  comments: string;
  scores: Record<string, number>;
  submissionId: string;
};
export async function saveSubmission(sub: Submission) {
  // Verify the active cycle before sending any review to the configured deployment.
  const current = await getApplicantByRow(sub.applicantRow);
  if (!current || current.applicantKey !== sub.applicantKey) return false;
  await callScript("review", { ...sub });
  return true;
}
