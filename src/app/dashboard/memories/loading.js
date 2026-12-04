export default function MemoriesLoading() {
  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <aside className="fixed left-0 top-0 hidden h-screen w-60 border-r border-[#DDD9D0] bg-[#ECE9E1] md:block" />

      <div className="flex flex-1 flex-col md:ml-60">
        <header className="h-14 border-b border-[#DDD9D0] bg-[#F4F2ED]" />

        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-11 w-full animate-pulse rounded-lg border border-[#DDD9D0] bg-white" />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse overflow-hidden rounded-xl border border-[#DDD9D0] bg-white"
                >
                  <div className="h-44 bg-[#ECE9E1]" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-4 w-20 rounded bg-[#ECE9E1]" />
                    <div className="h-5 w-48 rounded bg-[#DDD9D0]" />
                    <div className="h-3 w-32 rounded bg-[#ECE9E1]" />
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
