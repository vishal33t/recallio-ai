export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <aside className="fixed left-0 top-0 hidden h-screen w-60 border-r border-[#DDD9D0] bg-[#ECE9E1] md:block" />

      <div className="flex flex-1 flex-col md:ml-60">
        <header className="h-14 border-b border-[#DDD9D0] bg-[#F4F2ED]" />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="space-y-2">
              <div className="h-3 w-36 animate-pulse rounded bg-[#E0DDD4]" />
              <div className="h-8 w-64 animate-pulse rounded bg-[#DDD9D0]" />
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="h-56 animate-pulse rounded-xl bg-[#181816]/90 lg:col-span-5" />
              <div className="h-56 animate-pulse rounded-xl border border-[#DDD9D0] bg-white lg:col-span-4" />
              <div className="h-56 animate-pulse rounded-xl border border-[#DDD9D0] bg-white lg:col-span-3" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-xl border border-[#DDD9D0] bg-white"
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
