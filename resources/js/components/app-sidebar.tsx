import { Link, usePage } from '@inertiajs/react';
import { Book, BookOpen, Clock, CreditCard, FolderGit2, Layers, LayoutGrid, Users, LayoutDashboard, Library, Search, User, Settings } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';



const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const isAdmin = user?.roles?.includes('admin');

    const mainNavItems: NavItem[] = isAdmin
        ? [
              {
                  title: 'Dashboard',
                  href: dashboard().url,
                  icon: LayoutGrid,
              },
              {
                  title: 'Anggota',
                  href: '/members',
                  icon: Users,
              },
              {
                  title: 'Kategori',
                  href: '/categories',
                  icon: Layers,
              },
              {
                  title: 'Buku',
                  href: '/books',
                  icon: Book,
              },
              {
                  title: 'Peminjaman',
                  href: '/borrowings',
                  icon: Clock,
              },
              {
                  title: 'Denda',
                  href: '/fines',
                  icon: CreditCard,
              },
          ]
        : [
              {
                  title: 'Katalog Buku',
                  href: '/catalog',
                  icon: Book,
              },
              {
                  title: 'Riwayat Pinjam',
                  href: '/my-borrowings',
                  icon: Clock,
              },
              {
                  title: 'Denda Saya',
                  href: '/my-fines',
                  icon: CreditCard,
              },
          ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={isAdmin ? dashboard() : '/catalog'} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
