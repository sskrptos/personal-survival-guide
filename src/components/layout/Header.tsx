import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Compass, LayoutGrid, FolderTree, Settings2, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "仪表盘", icon: LayoutGrid, end: true },
  { to: "/categories", label: "分类", icon: FolderTree, end: false },
  { to: "/manage", label: "管理", icon: Settings2, end: false },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 bg-forest-800 text-paper-100 border-b-2 border-forest-900 shadow-[0_2px_0_rgba(20,26,15,0.5)]">
      {/* 顶部细线装饰 */}
      <div className="h-1 bg-gradient-to-r from-ember-500 via-tool-500 to-forest-500" />

      <div className="container max-w-7xl flex items-center justify-between gap-4 h-16 px-4 sm:px-6">
        {/* 品牌 */}
        <Link to="/" className="flex items-center gap-3 group min-w-0">
          <div className="relative w-10 h-10 shrink-0 bg-paper-100 text-forest-800 inline-flex items-center justify-center border border-paper-300">
            <Compass size={22} strokeWidth={2.4} />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-ember-500 border border-forest-900 rounded-full" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold leading-none tracking-tight">
              生存指南
            </div>
            <div className="stamp text-paper-300 mt-1">
              PERSONAL · SURVIVAL · GUIDE
            </div>
          </div>
        </Link>

        {/* 桌面导航 */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 px-4 h-10 text-sm font-medium uppercase tracking-wider transition-colors border-b-2",
                  isActive
                    ? "text-paper-50 border-ember-500"
                    : "text-paper-300 border-transparent hover:text-paper-100 hover:border-paper-300",
                )
              }
            >
              <item.icon size={16} strokeWidth={2.2} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* 移动端汉堡 */}
        <button
          className="md:hidden w-10 h-10 inline-flex items-center justify-center text-paper-100 hover:bg-forest-700 transition-colors"
          onClick={() => setOpen((v) => !v)}
          aria-label="菜单"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* 移动端菜单 */}
      {open && (
        <nav className="md:hidden border-t border-forest-700 bg-forest-800">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-6 h-14 text-sm font-medium uppercase tracking-wider border-b border-forest-700",
                  isActive
                    ? "text-paper-50 bg-forest-700"
                    : "text-paper-300 hover:bg-forest-700/50",
                )
              }
            >
              <item.icon size={18} strokeWidth={2.2} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      {/* 当前路径印章 */}
      <div className="hidden lg:block container max-w-7xl px-6 pb-2 -mt-1">
        <div className="flex items-center gap-2 stamp text-paper-400">
          <span className="w-1.5 h-1.5 bg-ember-500 rounded-full" />
          FIELD LOG · {location.pathname === "/" ? "DASHBOARD" : location.pathname.replace(/\//g, " ").trim().toUpperCase()}
        </div>
      </div>
    </header>
  );
}
