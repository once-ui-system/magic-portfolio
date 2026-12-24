import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ display: "grid", gap: "1.25rem", paddingBlock: "var(--section)" }}>
      <h1 className="display">Page not found</h1>
      <p className="lead">The page you are looking for does not exist.</p>
      <p>
        <Link href="/" className="button">
          Go to the home page
        </Link>
      </p>
    </div>
  );
}
