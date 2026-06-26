"use client";
import { useOrganization } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  BookOpen01Icon,
  Settings01Icon,
  UserGroupIcon,
  FilterMailSquareIcon,
  UserEdit01Icon,
  Inbox,
  BotIcon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname,useRouter } from "next/navigation";

const globalLinks = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardSquare01Icon },
  { label: "Team",      href: "/team",      icon: UserGroupIcon },
  { label: "Settings",  href: "/settings",  icon: Settings01Icon },
];

const agentLinks = [
  { label: "Customize", href: "/agents", icon: FilterMailSquareIcon },
  { label: "Knowledge", href: "knowledge", icon: BookOpen01Icon },
  { label: "Leads",     href: "leads",     icon: UserEdit01Icon },
  { label: "Inbox",     href: "inbox",     icon: Inbox },
];

export function AppSidebar() {
  const pathname = usePathname();
const router = useRouter();
const { organization } = useOrganization();

const prevOrgId = useRef(organization?.id);
useEffect(() => {
  // org actually changed
  if (prevOrgId.current && prevOrgId.current !== organization?.id) {
    // clear agentId from URL so stale agent isn't shown
    router.push(pathname); // removes all query params
  }
  prevOrgId.current = organization?.id;
}, [organization?.id]);
  return (
    <Sidebar className="border-r border-sidebar-border">

      <SidebarHeader className="px-3 py-4">
        <OrganizationSwitcher
          hidePersonal
          appearance={{
            elements: {
              rootBox: "w-full",
              organizationSwitcherTrigger:
                "w-full justify-between rounded-md px-3 py-2 text-sm font-medium hover:bg-sidebar-accent transition-colors",
            },
          }}
        />
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent className="px-2 py-2">

        {/* Global */}
        <SidebarGroup>
          <SidebarMenu>
            {globalLinks.map((link) => (
              <SidebarMenuItem key={link.href}>
                <SidebarMenuButton asChild isActive={pathname === link.href}>
                  <Link href={link.href} className="flex items-center gap-3">
                    <HugeiconsIcon icon={link.icon} size={18} color="currentColor" strokeWidth={1.5} />
                    <span>{link.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="my-2" />

        {/* Per-agent */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <HugeiconsIcon icon={BotIcon} size={13} color="currentColor" strokeWidth={1.5} />
            Agent
          </SidebarGroupLabel>

          <SidebarMenu>
            {agentLinks.map((link) => {
             

              return (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton asChild isActive={pathname === link.href}>
                    <Link href={link.href} className="flex items-center gap-3">
                      <HugeiconsIcon icon={link.icon} size={18} color="currentColor" strokeWidth={1.5} />
                      <span>{link.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

      </SidebarContent>

      <SidebarFooter className="px-3 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <UserButton appearance={{ elements: { avatarBox: "size-8" } }} />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium truncate">Account</span>
            <span className="text-xs text-muted-foreground truncate">Manage profile</span>
          </div>
        </div>
      </SidebarFooter>

    </Sidebar>
  );
}