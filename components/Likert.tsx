const levels = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];
export default function Likert({ name, value, onChange }: { name: string; value?: number; onChange: (n: number) => void }) {
  return <div className="levels">{levels.map((label, i) => <label key={label}>
    <input type="radio" name={name} value={i + 1} checked={value === i + 1} onChange={() => onChange(i + 1)} required />
    <span className="number">{i + 1}</span><span className="scale-label">{label}</span>
  </label>)}</div>;
}
