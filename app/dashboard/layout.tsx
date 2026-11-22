import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // TODO: পরে এখানে Better Auth থেকে আসল ইউজারের রোল নিবো
  const userRole = "vendor"; 

  return (
    <div className="flex flex-1 w-full max-w-7xl mx-auto">
      {/* Sidebar */}
      <Sidebar role={userRole} />
      
      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}