export default function MemoriesLoading() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-gray-200 bg-white md:block" />

      <div className="flex flex-1 flex-col md:ml-64">
        <header className="h-16 border-b border-gray-200 bg-white" />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-10 w-full animate-pulse rounded-xl bg-white border border-gray-200" />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
                >
                  <div className="h-36 bg-gray-100" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-4 w-20 rounded-full bg-gray-100" />
                    <div className="h-5 w-48 rounded bg-gray-200" />
                    <div className="h-3 w-32 rounded bg-gray-100" />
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
