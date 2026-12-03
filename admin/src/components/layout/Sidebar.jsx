'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSidebar } from '../../context/SidebarContext';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Users,
  Warehouse,
  Star,
  CreditCard,
  Settings,
  Leaf,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Tag,
  Percent,
  Wallet,
} from 'lucide-react';

const Sidebar = () => {
  const pathname = usePathname();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    const syncViewport = () => setIsMobile(mediaQuery.matches);

    syncViewport();
    mediaQuery.addEventListener('change', syncViewport);
    return () => mediaQuery.removeEventListener('change', syncViewport);
  }, []);

  // The sidebar turns into a horizontal navigation bar on mobile, so keep labels visible.
  const collapsed = isCollapsed && !isMobile;

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Products', path: '/products', icon: Package },
    { label: 'Categories', path: '/categories', icon: Layers },
    { label: 'Orders', path: '/orders', icon: ShoppingBag },
    { label: 'Customers', path: '/customers', icon: Users },
    { label: 'KLN Wallet', path: '/wallet', icon: Wallet },
    { label: 'Offers & Discounts', path: '/offers', icon: Tag },
    { label: 'Inventory & Stock', path: '/inventory', icon: Warehouse },
    { label: 'Reviews', path: '/reviews', icon: Star },
    { label: 'Payments & Invoices', path: '/payments', icon: CreditCard },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand-icon flex-none">
          <img src="/images/kln-logo.jpg" alt="KLN Ayurveda Logo" className="w-7 h-7 rounded-full object-contain" />
        </div>
        {!collapsed && (
          <div className="sidebar-brand-text animate-fadeIn">
            <div className="sidebar-brand-title">KLN Ayurveda</div>
            <div className="sidebar-brand-sub flex items-center gap-1">
              <Sparkles size={10} className="text-[#C9A66B]" />
              <span>Admin Portal</span>
            </div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {!collapsed && <div className="nav-section-title">Core Management</div>}
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              title={collapsed ? item.label : undefined}
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} className="flex-none" />
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#C9A66B] shadow-[0_0_8px_#C9A66B]" />
              )}
            </Link>
          );
        })}

        {!collapsed && <div className="nav-section-title" style={{ marginTop: '1.2rem' }}>Store Operations</div>}
        {navItems.slice(5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              title={collapsed ? item.label : undefined}
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} className="flex-none" />
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#C9A66B] shadow-[0_0_8px_#C9A66B]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse / Expand Footer Toggle Button */}
      <div className="sidebar-footer">
        <button
          onClick={toggleSidebar}
          className="sidebar-toggle-btn"
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span></span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
