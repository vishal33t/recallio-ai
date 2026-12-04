import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";

export default function UploadLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#F4F2ED]">
      <DashboardSidebar />

      <div className="flex flex-1 flex-col md:ml-60">
        <DashboardHeader
          title="Capture Memory"
          subtitle="Upload a screenshot for Vision AI + OCR extraction"
        />

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
