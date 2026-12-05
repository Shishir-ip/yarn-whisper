import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="section container empty page-enter">
      <span className="big">🧶</span>
      <h3>This thread leads nowhere</h3>
      <p>The page you're looking for doesn't exist or has been unraveled.</p>
      <Link href="/" className="btn" style={{ marginTop: 18 }}>Back to Home</Link>
    </div>
  );
}