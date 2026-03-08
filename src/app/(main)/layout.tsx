import Navbar from "@/components/layout/Navbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-[16vw_1fr] min-h-0 gap-4 p-4" style={{ gridTemplateColumns: "clamp(148px, 16vw, 232px) 1fr", backgroundColor: "#FCFBF7" }}>
      <Navbar />
      <main className="min-w-0 py-4 pr-2 overflow-auto">
        {children}
      </main>
    </div>
  );
}
