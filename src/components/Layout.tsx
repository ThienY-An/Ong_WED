import { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, BarChart3, LogOut, Hexagon, FileText, CheckCircle2, CreditCard } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

interface LayoutProps {
  children: ReactNode;
}

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, setOpen } = useSidebar();

  const handleLogout = () => {
    localStorage.removeItem("admin_authenticated");
    navigate("/");
  };

  const navItems = [
    { path: "/dashboard", label: "Tổng Quan", icon: LayoutDashboard },
    { path: "/farm-owners", label: "Chủ Trại", icon: Users },
    { path: "/statistics", label: "Thống Kê", icon: BarChart3 },
    { path: "/payments", label: "Thanh Toán", icon: CreditCard },
  ];

  const postNavItems = [
    { path: "/posts/pending", label: "Duyệt Bài Đăng", icon: CheckCircle2 },
    { path: "/posts/all", label: "Tất Cả Bài Đăng", icon: FileText },
  ];

  const isCollapsed = state === "collapsed";

  return (
    <Sidebar
      collapsible="icon"
      // Auto expand/Collapse on hover:
      onMouseEnter={() => setOpen?.(true)}
      onMouseLeave={() => setOpen?.(false)}
    >
      <SidebarContent className="flex flex-col">
        {/* Header logo */}
        <div className="border-b border-sidebar-border">
          <div className={`p-4 ${isCollapsed ? "px-3" : ""}`}>
            <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
              <div
                className={`rounded-xl flex items-center justify-center shrink-0
                ${isCollapsed ? "w-9 h-9" : "w-10 h-10"} bg-primary`}
              >
                <Hexagon className={`${isCollapsed ? "w-4 h-4" : "w-5 h-5"} text-white`} />
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <h2 className="font-bold text-sidebar-foreground truncate">Trại Ong</h2>
                  <p className="text-xs text-sidebar-foreground/70">Quản Trị</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Menu */}
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      onClick={() => navigate(item.path)}
                      isActive={isActive}
                      tooltip={item.label}
                      className={isCollapsed ? "justify-center" : ""}
                    >
                      <Icon className="h-4 w-4" />
                      <span className={`${isCollapsed ? "hidden" : ""}`}>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Posts Menu */}
        <SidebarGroup>
          <SidebarGroupLabel>Bài Đăng</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {postNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      onClick={() => navigate(item.path)}
                      isActive={isActive}
                      tooltip={item.label}
                      className={isCollapsed ? "justify-center" : ""}
                    >
                      <Icon className="h-4 w-4" />
                      <span className={`${isCollapsed ? "hidden" : ""}`}>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Logout pinned bottom */}
        <div className="mt-auto">
          <div className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleLogout}
                  tooltip="Đăng Xuất"
                  className={isCollapsed ? "justify-center" : ""}
                >
                  <LogOut className="h-4 w-4" />
                  <span className={`${isCollapsed ? "hidden" : ""}`}>Đăng Xuất</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

const Layout = ({ children }: LayoutProps) => {
  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">
          <header className="h-12 flex items-center border-b px-4">
            <SidebarTrigger />
          </header>
          <div className="container mx-auto p-6 max-w-10xl">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
