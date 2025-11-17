const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL as string;
const APPS_SCRIPT_TOKEN = process.env.APPS_SCRIPT_TOKEN as string;

export type Applicant = {
  row: number;
  "Applicant Name": string;
  "Department": string;
  "Project Title": string;
  "Project Description": string;
  "Preferred Qualifications": string;
  "Required Qualifications": string;
  "Student Skillsets Gained": string;
  [k: string]: any;
};

export type RubricItem = { id: string; label: string; weight: number };

export const RUBRIC: RubricItem[] = [
  { id: "Q1", label: "The applicant meets COSS Emerging Scholars eligibility requirements and the application is complete and internally consistent.", weight: 8 },
  { id: "Q2", label: "The proposed scope is feasible within the stated duration (semester or academic year) and start in Fall 2026.", weight: 14 },
  { id: "Q3", label: "The project states specific, meaningful objectives with clear relevance to the social sciences and/or community impact.", weight: 14 },
  { id: "Q4", label: "Anticipated deliverables (e.g., poster, brief, dataset, outreach product) are realistic and connected to a dissemination plan.", weight: 12 },
  { id: "Q5", label: "The proposal identifies explicit, assessable skills/know-how the student will gain and how growth will be supported.", weight: 14 },
  { id: "Q6", label: "The mentorship approach is clear and actionable, with concrete measures of mentor and mentee success and relevant past experience.", weight: 16 },
  { id: "Q7", label: "The project uses an inclusive approach and includes strategies to support students historically excluded from research opportunities.", weight: 12 },
  { id: "Q8", label: "The recruitment statement is inclusive and clear; required and preferred qualifications are reasonable for undergraduates (no unnecessary barriers), and skills to be acquired are explicit.", weight: 10 },
];

async function callScript(path: string, opts?: RequestInit) {
  if (!APPS_SCRIPT_URL || !APPS_SCRIPT_TOKEN) throw new Error("Missing APPS_SCRIPT_URL/APPS_SCRIPT_TOKEN");
  const method = (opts?.method || "GET").toUpperCase();
  if (method === "GET") {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set("token", APPS_SCRIPT_TOKEN);
    url.searchParams.set("action", path);
    const res = await fetch(url.toString(), { cache: "no-store" });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Apps Script error");
    return json;
  } else {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: APPS_SCRIPT_TOKEN, action: path, ...(opts?.body ? JSON.parse(opts.body as string) : {}) }),
      cache: "no-store",
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Apps Script error");
    return json;
  }
}

export async function getApplicants(): Promise<Applicant[]> {
  const json = await callScript("applicants", { method: "GET" });
  return json.data as Applicant[];
}

export async function getApplicantByRow(rowIndex: number): Promise<Applicant | null> {
  const list = await getApplicants();
  return list.find((r) => r.row === rowIndex) || null;
}

export type Submission = {
  reviewer: string;
  applicantRow: number;
  recommendation: "Recommend" | "Alternate" | "Do Not Recommend";
  comments: string;
  total: number;
  scores: Record<string, number>;
};

export async function saveSubmission(applicant: Applicant, sub: Submission) {
  await callScript("review", {
    method: "POST",
    body: JSON.stringify({
      reviewer: sub.reviewer,
      applicantRow: sub.applicantRow,
      applicantName: applicant["Applicant Name"],
      department: applicant["Department"],
      total: sub.total,
      recommendation: sub.recommendation,
      comments: sub.comments,
      scores: sub.scores,
    }),
  });
}
