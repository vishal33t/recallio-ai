import { redirect } from "next/navigation";
import { auth } from "@/auth";
import MemoryVaultSplash from "@/components/MemoryVaultSplash";

export default async function HomePage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return <MemoryVaultSplash />;
}
