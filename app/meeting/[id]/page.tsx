import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MeetingView } from "./meeting-view";
import { Id } from "@/convex/_generated/dataModel";

export default async function MeetingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: Id<"meetings"> }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const id = (await params).id;
  const token = (await searchParams).token ?? undefined;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Header />
      <main className="container mx-auto w-full max-w-3xl py-8 md:py-12 px-4 lg:px-6">
        <MeetingView meetingId={id} token={token} />
      </main>
      <Footer />
    </div>
  );
}
