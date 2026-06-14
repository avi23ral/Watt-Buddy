import { useAuth } from "@workspace/replit-auth-web";
import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { Loader2, Home, BarChart3, LogOut, Settings as SettingsIcon, Zap, Footprints } from "lucide-react";
import { formatZar } from "@/lib/format";
import { Sidebar, SidebarContent, SidebarHeader, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PersonaSwitcher, shouldShowPersonaSwitcher } from "@/components/persona-switcher";

export function Layout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const [location] = useLocation();
  const { data: me, isLoading } = useGetMe();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2.5 font-medium text-lg text-primary">
              <span className="h-7 w-7 rounded-full bg-signal flex items-center justify-center">
                <Zap className="h-3.5 w-3.5 text-primary" fill="currentColor" />
              </span>
              SunPay
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={location === item.href}>
                        <Link href={item.href}>
                          <item.icon className="h-4 w-4 mr-2" />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <header className="h-14 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
            </div>
            
            <div className="flex items-center gap-3">
              {shouldShowPersonaSwitcher(me?.user?.email) && <PersonaSwitcher />}
              {me?.headline && (
                <div className="hidden sm:flex items-baseline gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">Earned this month ·</span>
                  <span className="font-medium tabular-nums text-primary">
                    {formatZar(me.headline.monthlySavingsZar)}
                  </span>
                </div>
              )}
              {me?.user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
                      <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                        <AvatarImage src={me.user.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-primary/5 text-primary text-xs">
                          {me.user.firstName?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => logout()}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </header>
          
          <div className="flex-1 overflow-auto pb-20 md:pb-0">
            {children}
          </div>

          {/* Mobile bottom nav */}
          <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-border">
            <div className="grid grid-cols-4">
              {NAV_ITEMS.map((item) => {
                const active = location === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] ${active ? "text-primary" : "text-muted-foreground"}`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </main>
      </div>
    </SidebarProvider>
  );
}

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/ladder", label: "Ladder", icon: Footprints },
  { href: "/value-flow", label: "Earnings", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
] as const;
