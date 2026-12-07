import Link from 'next/link';
import Empty from '@/components/Empty';

export default function NotFound() {
  return (
    <div className="section container page-enter">
      <Empty icon="yarn" title="This thread leads nowhere">
        The page you're looking for doesn't exist or has been unraveled.
      </Empty>
      <div style={{ textAlign: 'center' }}>
        <Link href="/" className="btn">Back to home</Link>
      </div>
    </div>
  );
}