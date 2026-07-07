import React from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  Archive, 
  User, 
  LogOut, 
  School,
  ChevronDown,
  ShieldAlert,
  Sliders,
  Settings,
  Bell
} from "lucide-react";

// Types for Next.js 15 layout params
interface DashboardLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    school_slug: string;
  }>;
}

export default async function DashboardLayout({
  children,
  params,
}: DashboardLayoutProps) {
  // Resolve params asynchronously as required by Next.js 15
  const resolvedParams = await params;
  const { school_slug } = resolvedParams;

  // Retrieve tenant context securely from headers
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id") || "SMPK-PAMEKASAN-MAIN";
  const userRole = headerStore.get("x-user-role") || "Elite Administrator";
  const userName = headerStore.get("x-user-name") || "Sabrun Jamil";

  // Simulate server-side school resolution based on active slug and tenant ID
  // In a real application, this would fetch from the database using Drizzle:
  // const school = await db.query.schools.findFirst({ where: eq(schools.slug, school_slug) });
  const schoolName = school_slug
    ? school_slug.replace(/-/g, " ").toUpperCase()
    : "SMPK PAMEKASAN";

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans antialiased">
      {/* Sidebar Navigation */}
      <aside 
        id="sidebar"
        className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-[#E9ECEF] bg-[#FFFFFF] transition-transform duration-300 md:translate-x-0"
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-[#E9ECEF]">
          <Link href={`/${school_slug}`} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-[#1A1A1A] text-white">
              <span className="font-mono text-sm font-bold tracking-wider">JS</span>
            </div>
            <div className="flex flex-col">
              <span className="font-sans text-xs font-semibold tracking-widest text-[#1A1A1A]">JASASAJA</span>
              <span className="font-mono text-[9px] text-[#868E96] tracking-wider uppercase">Memory Groups</span>
            </div>
          </Link>
        </div>

        {/* School Context Indicator */}
        <div className="px-6 py-4 border-b border-[#E9ECEF] bg-[#F8F9FA]">
          <div className="flex items-center gap-2.5">
            <School className="h-4 w-4 text-[#495057]" />
            <div className="flex flex-col overflow-hidden">
              <span className="font-sans text-xs font-semibold text-[#343A40] truncate">
                {schoolName}
              </span>
              <span className="font-mono text-[9px] text-[#495057] truncate tracking-normal">
                ID: {tenantSchoolId}
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 space-y-1 px-4 py-6">
          <Link
            id="nav-dashboard"
            href={`/${school_slug}`}
            className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded text-[#495057] hover:bg-[#F1F3F5] hover:text-[#1A1A1A] transition-colors"
          >
            <LayoutDashboard className="h-4 w-4 text-[#868E96]" />
            Dashboard
          </Link>

          <Link
            id="nav-archives"
            href={`/${school_slug}/archives`}
            className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded text-[#495057] hover:bg-[#F1F3F5] hover:text-[#1A1A1A] transition-colors"
          >
            <FileText className="h-4 w-4 text-[#868E96]" />
            Smart Digital Archives
          </Link>

          <Link
            id="nav-sarpras"
            href={`/${school_slug}/sarpras`}
            className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded text-[#1A1A1A] bg-[#F1F3F5] transition-colors"
          >
            <Archive className="h-4 w-4 text-[#1A1A1A]" />
            Sarpras & Inventory
          </Link>

          <Link
            id="nav-compliance"
            href={`/${school_slug}/compliance`}
            className="flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded text-[#495057] hover:bg-[#F1F3F5] hover:text-[#1A1A1A] transition-colors"
          >
            <ShieldAlert className="h-4 w-4 text-[#868E96]" />
            BOSP Compliance
          </Link>
        </nav>

        {/* Navigation Sidebar Footer */}
        <div className="border-t border-[#E9ECEF] p-4 bg-[#FFFFFF]">
          <div className="flex items-center justify-between rounded-lg p-2 hover:bg-[#F8F9FA] transition-colors">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9ECEF] text-[#495057]">
                <User className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-sans text-xs font-medium text-[#212529]">{userName}</span>
                <span className="font-mono text-[9px] text-[#868E96] tracking-tight">{userRole}</span>
              </div>
            </div>
            <Link href="/auth/signout" className="text-[#868E96] hover:text-[#DC3545] transition-colors">
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Stage */}
      <div className="flex flex-1 flex-col pl-64">
        {/* Sticky Topbar */}
        <header 
          id="topbar"
          className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-[#E9ECEF] bg-[#FFFFFF] px-8"
        >
          {/* Breadcrumb Info */}
          <div className="flex items-center gap-2 font-sans text-xs">
            <span className="text-[#868E96]">Multi-Tenant Shell</span>
            <span className="text-[#CED4DA] font-light">/</span>
            <span className="text-[#343A40] font-semibold">{schoolName}</span>
          </div>

          {/* Quick Actions & Profile Panel */}
          <div className="flex items-center gap-4">
            {/* Notification Alert */}
            <button 
              id="btn-notifications"
              className="relative p-2 text-[#868E96] hover:text-[#1A1A1A] hover:bg-[#F8F9FA] rounded transition-all"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#2B8A3E]"></span>
            </button>

            {/* Custom Settings Gear */}
            <button 
              id="btn-settings"
              className="p-2 text-[#868E96] hover:text-[#1A1A1A] hover:bg-[#F8F9FA] rounded transition-all"
            >
              <Settings className="h-4 w-4" />
            </button>

            <div className="h-5 w-px bg-[#E9ECEF]"></div>

            {/* Active User Panel */}
            <div className="flex items-center gap-3">
              <div className="flex flex-col text-right">
                <span className="font-sans text-xs font-semibold text-[#1A1A1A]">{userName}</span>
                <span className="font-mono text-[9px] text-[#2B8A3E] uppercase tracking-wider font-semibold">
                  {userRole.split(' ')[0]}
                </span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded bg-[#DEE2E6] text-[#495057] ring-1 ring-[#CED4DA]">
                <span className="font-mono text-xs font-semibold">SJ</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content View */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
