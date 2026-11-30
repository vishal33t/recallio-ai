export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar skeleton */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-gray-200 bg-white md:block" />

      <div className="flex flex-1 flex-col md:ml-64">
        {/* Header skeleton */}
        <header className="h-16 border-b border-gray-200 bg-white" />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Greeting */}
            <div className="space-y-2">
              <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-4 w-80 animate-pulse rounded-lg bg-gray-100" />
            </div>

            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-xl border border-gray-200 bg-white p-6"
                >
                  <div className="h-4 w-24 rounded bg-gray-200" />
                  <div className="mt-4 h-8 w-16 rounded bg-gray-200" />
                </div>
              ))}
            </div>

            {/* Recent memories */}
            <div className="space-y-3">
              <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-32 animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white"
                >
                  <div className="w-32 bg-gray-100" />
                  <div className="flex-1 space-y-3 p-4">
                    <div className="h-4 w-20 rounded-full bg-gray-100" />
                    <div className="h-5 w-64 rounded bg-gray-200" />
                    <div className="h-4 w-48 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
