export default function Access({ path, retry }: { path: string; retry?: boolean }) {
  return <main className="access paper">
    <p className="eyebrow">2027–28 faculty applications</p>
    <h1>Committee sign-in</h1>
    <p>Enter the committee access code to read applications and submit reviews.</p>
    <form method="post" action="/api/access">
      <input type="hidden" name="returnTo" value={path} />
      <label htmlFor="code">Committee access code</label>
      <input id="code" name="code" type="password" autoComplete="current-password" required />
      {retry && <p role="alert">That code was not accepted. Check it and try again.</p>}
      <button className="primary">Open applications</button>
    </form>
  </main>;
}
