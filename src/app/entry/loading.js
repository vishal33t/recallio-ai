import BrandMark from "@/components/BrandMark";
import { APP_NAME } from "@/lib/brand";

export default function EntryLoading() {
  return (
    <main className="bg-paper-grid flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-[#141413] bg-white p-8 shadow-[8px_8px_0px_#141413]">
        <div className="flex items-center gap-3">
          <BrandMark size={28} />
          <div>
            <p className="text-base font-bold text-[#141413]">{APP_NAME}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E04F26]">
              LOADING WORKSPACE…
            </p>
          </div>
        </div>
        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E1]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#E04F26]" />
        </div>
      </div>
    </main>
  );
}
