export default function Loading() {
  return (
    <div className="container section" aria-busy="true" aria-label="Loading">
      <div className="sk sk-hero" />
      <div className="sk-strip">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="sk sk-chip" />)}
      </div>
      <div className="sk-grid">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="sk sk-card" />)}
      </div>
    </div>
  );
}