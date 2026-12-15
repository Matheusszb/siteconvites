import Link from "next/link";
export default function Brand() {
  return (
    <Link href="/" className="brand">
      <span aria-hidden="true" />
      <div>
        MTS Arts<small>CONVITES</small>
      </div>
    </Link>
  );
}
