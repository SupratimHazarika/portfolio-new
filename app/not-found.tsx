import Link from 'next/link';
export default function NotFound() {
  return <div className="shell grid min-h-[90svh] content-center gap-6"><h1 className="sec-title">Lost?</h1><p className="sec-intro">There’s nothing at this address.</p><p><Link className="pill big bg-4" href="/">Back to the start</Link></p></div>;
}
