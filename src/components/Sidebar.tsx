"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, ShoppingCart, BarChart3, PackageOpen } from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Tổng quan", path: "/", icon: <LayoutDashboard size={20} /> },
    { name: "Đơn hàng", path: "/orders", icon: <ShoppingCart size={20} /> },
    { name: "Thống kê", path: "/reports", icon: <BarChart3 size={20} /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <PackageOpen size={28} />
        <span>Sổ Kế Toán</span>
      </div>
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== "/" && pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`nav-link ${isActive ? "active" : ""}`}
            >
              {item.icon} {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
