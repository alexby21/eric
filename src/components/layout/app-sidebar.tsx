'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Landmark,
  Settings,
  DollarSign,
  Users,
  LogOut,
  ListChecks,
  Trash,
  Home,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth, useUser } from '@/firebase';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/loans', label: 'Ventas', icon: Landmark },
  { href: '/borrowers', label: 'Ventas Activas', icon: Users },
  { href: '/installment-management', label: 'Gestión de Cuotas', icon: ListChecks },
  { href: '/trash', label: 'Papelera', icon: Trash },
];

export function AppSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = () => {
    auth.signOut();
    router.push('/login');
  };

  return (
    <Sidebar>
      <SidebarHeader className="h-24 flex items-center justify-center p-4 group-data-[collapsible=icon]:h-16">
        <div className="flex flex-col items-center gap-2">
            <Avatar className="h-12 w-12 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 transition-all">
                <AvatarFallback className="text-xl font-bold bg-primary text-primary-foreground">E</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden transition-all duration-300 w-full group-data-[collapsible=icon]:w-0 text-center">
                <span className="text-sm font-semibold text-sidebar-foreground whitespace-nowrap">{user?.displayName || 'ACCOUNT'}</span>
                <span className="text-xs text-sidebar-foreground/70 whitespace-nowrap">{user?.email}</span>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, side: 'right' }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === '/settings'}
              tooltip={{ children: 'Options', side: 'right' }}
            >
              <Link href="#">
                <Settings />
                <span>Options</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              tooltip={{ children: 'Cerrar Sesión', side: 'right' }}
            >
              <LogOut />
              <span>Cerrar Sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
