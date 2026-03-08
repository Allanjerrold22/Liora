/**
 * Viewer sub-layout: override the main column so it doesn't scroll.
 * The viewer page controls its own scroll inside the reading area.
 */
export default function ViewerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col overflow-hidden -mt-4 -mr-2 -ml-0">
      {children}
    </div>
  );
}
