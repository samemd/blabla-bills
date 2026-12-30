import { HomeView } from "@/components/bill-tracker/home-view";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default async function Page() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <Header />
      <main className="mx-auto max-w-3xl px-4 lg:px-6">
        <HomeView />
      </main>
      <Footer />
    </div>
  );
}
