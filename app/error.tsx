"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="access paper"><p className="eyebrow">2027–28 faculty applications</p>
    <h1>Applications unavailable</h1><p>The 2027–28 review workbook could not be loaded. Retry, or ask the committee organizer to check the Apps Script connection.</p>
    <button className="primary" onClick={reset} style={{marginTop:"1rem"}}>Try again</button></main>;
}
