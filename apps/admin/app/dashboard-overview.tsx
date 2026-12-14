import Link from "next/link";

const iconPaths = {
  book: "M12 7v14m0-14C9 4 5 4 2 5v14c3-1 7-1 10 2m0-14c3-3 7-3 10-2v14c-3-1-7-1-10 2",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  draft:
    "M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9m-6-6 6 6h-6zM9 13h6m-6 4h6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  logout: "M10 17l5-5-5-5m5 5H3m10-8h7v16h-7",
};

export function DashboardIcon({
  name,
  className = "size-5",
}: {
  name: keyof typeof iconPaths;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function DashboardOverview() {
  return (
    <section
      id="ringkasan"
      aria-labelledby="dashboard-title"
      className="scroll-mt-6 space-y-5"
    >
      <div className="relative isolate overflow-hidden rounded-2xl bg-indigo-950 px-6 py-8 text-white sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-20 -z-10 size-[30rem] rounded-full border border-white/15 bg-indigo-800/45 ring-[45px] ring-indigo-700/20 sm:-right-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-0 -z-10 hidden text-9xl leading-none font-bold text-indigo-300/20 lg:block"
        >
          한글
        </div>
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-indigo-200 uppercase">
          Persiapan EPS-TOPIK
        </p>
        <h1
          id="dashboard-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Dashboard Admin
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100">
          Kelola soal latihan Listening untuk persiapan EPS-TOPIK.
        </p>
        <Link
          href="/listening"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-950 hover:bg-indigo-50"
        >
          <DashboardIcon name="arrow" className="size-4" />
          Buka Bank Soal Listening
        </Link>
      </div>
    </section>
  );
}
