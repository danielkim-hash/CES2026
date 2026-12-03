export const CYCLE = "2027-28";
export const CYCLE_LABEL = "2027–28";

export type RubricItem = { id: string; label: string; weight: number };

export const RUBRIC: RubricItem[] = [
  { id: "Q1", label: "The applicant meets COSS Emerging Scholars eligibility requirements and the application is complete and internally consistent.", weight: 8 },
  { id: "Q2", label: "The proposed scope is feasible within the stated duration (semester or academic year) with a Fall 2027 start.", weight: 14 },
  { id: "Q3", label: "The project states specific, meaningful objectives with clear relevance to the social sciences and/or community impact.", weight: 14 },
  { id: "Q4", label: "Anticipated deliverables (e.g., poster, brief, dataset, outreach product) are realistic and connected to a dissemination plan.", weight: 12 },
  { id: "Q5", label: "The proposal identifies explicit, assessable skills/know-how the student will gain and how growth will be supported.", weight: 14 },
  { id: "Q6", label: "The mentorship approach is clear and actionable, with concrete measures of mentor and mentee success and relevant past experience.", weight: 16 },
  { id: "Q7", label: "The project uses an inclusive approach and includes strategies to support students historically excluded from research opportunities.", weight: 12 },
  { id: "Q8", label: "The recruitment statement is inclusive and clear; required and preferred qualifications are reasonable for undergraduates (no unnecessary barriers), and skills to be acquired are explicit.", weight: 10 },
];

export function weightedTotal(scores: Record<string, number>) {
  return RUBRIC.reduce((sum, item) => sum + (scores[item.id] || 0) * item.weight, 0) / 5;
}

export const recommendations = ["Recommend", "Alternate", "Do Not Recommend"] as const;
export type Recommendation = (typeof recommendations)[number];
