export default function ScoreCard({ total, count, saving, saved }: { total: number; count: number; saving: boolean; saved: boolean }) {
  return <aside className="score paper">
    <p className="eyebrow">Weighted total</p>
    <p className="points">{total.toFixed(2)} <small>/ 100</small></p>
    <progress aria-label="Questions scored" value={count} max={8} />
    <p className="quiet">{count} of 8 questions scored</p>
    <button form="review-form" type="submit" className="primary" disabled={saving || saved}>
      {saved ? "Review submitted" : saving ? "Submitting…" : "Submit review"}
    </button>
  </aside>;
}
