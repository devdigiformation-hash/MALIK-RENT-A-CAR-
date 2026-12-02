import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center space-y-4">
      <p className="font-mono text-sm font-bold text-[#E50920]">404 • PAGE NOT FOUND</p>
      <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
        Route not on our map
      </h1>
      <p className="text-sm text-[#A1A8B5] max-w-md">
        The requested page or vehicle slug could not be found. Explore our active Lahore fleet instead.
      </p>
      <div className="flex gap-3 pt-2">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-white/10 text-white text-sm font-semibold"
        >
          Back Home
        </Link>
        <Link
          href="/fleet"
          className="px-5 py-2.5 rounded-xl bg-[#E50920] text-white text-sm font-semibold"
        >
          View Fleet
        </Link>
      </div>
    </div>
  );
}
