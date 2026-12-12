import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useTenant } from '../context/TenantContext';
import { useLogout } from '../modules/auth/hooks/useAuthMutations';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpFromLine,
  Bell,
  Check,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  CreditCard,
  Factory,
  FolderTree,
  Hammer,
  LayoutDashboard,
  Layers,
  ListTree,
  LogOut,
  Moon,
  Package,
  PackageCheck,
  PackageMinus,
  Plus,
  Receipt,
  Repeat,
  ScanSearch,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Tag,
  Trash2,
  TreePine,
  Truck,
  User,
  UserCog,
  Users,
  Warehouse,
} from 'lucide-react';

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentOrg, userMemberships = [], switchOrg } = useTenant();
  const { mutate: logout, isPending } = useLogout();

  const [isOrgMenuOpen, setIsOrgMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const orgDropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Read logged-in user from localStorage
  const authUser = (() => {
    try {
      const raw = localStorage.getItem('auth_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const userRole = currentOrg?.myRole || 'STAFF';
  const currentPlan = currentOrg?.plan || 'FREE';

  const menuSections = [
    {
      section: 'OVERVIEW',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER', 'HR'] },
      ],
    },
    {
      section: 'PROCUREMENT',
      items: [
        { name: 'Suppliers', path: '/suppliers', icon: Truck, roles: ['OWNER', 'MANAGER'] },
        { name: 'Purchase Orders', path: '/purchase-orders', icon: ClipboardList, roles: ['OWNER', 'MANAGER'] },
      ],
    },
    {
      section: 'INVENTORY',
      items: [
        { name: 'Stock', path: '/inventory', icon: Package, roles: ['OWNER', 'MANAGER'] },
        { name: 'Items', path: '/items', icon: Tag, roles: ['OWNER', 'MANAGER'] },
        { name: 'Categories', path: '/categories', icon: FolderTree, roles: ['OWNER', 'MANAGER'] },
        { name: 'Warehouses', path: '/warehouses', icon: Warehouse, roles: ['OWNER', 'MANAGER'] },
        { name: 'Batches', path: '/batches', icon: Layers, roles: ['OWNER', 'MANAGER'] },
        { name: 'Goods Receipts', path: '/goods-receipts', icon: PackageCheck, roles: ['OWNER', 'MANAGER'] },
        { name: 'Quality Inspections', path: '/quality-inspections', icon: ScanSearch, roles: ['OWNER', 'MANAGER'] },
        { name: 'Transfers', path: '/transfers', icon: ArrowLeftRight, roles: ['OWNER', 'MANAGER'] },
        { name: 'Adjustments', path: '/adjustments', icon: SlidersHorizontal, roles: ['OWNER', 'MANAGER'] },
        { name: 'Scraps', path: '/scraps', icon: Trash2, roles: ['OWNER', 'MANAGER'] },
        { name: 'Stock Movements', path: '/stock-movements', icon: Activity, roles: ['OWNER', 'MANAGER'] },
      ],
    },
    {
      section: 'PRODUCTION',
      items: [
        { name: 'BOMs', path: '/boms', icon: ListTree, roles: ['OWNER', 'MANAGER'] },
        { name: 'Production Orders', path: '/production-orders', icon: Factory, roles: ['OWNER', 'MANAGER'] },
        { name: 'Work Orders', path: '/work-orders', icon: Hammer, roles: ['OWNER', 'MANAGER'] },
        { name: 'Material Issues', path: '/material-issues', icon: PackageMinus, roles: ['OWNER', 'MANAGER'] },
      ],
    },
    {
      section: 'SALES',
      items: [
        { name: 'Customers', path: '/customers', icon: Users, roles: ['OWNER', 'MANAGER'] },
        { name: 'Sales Orders', path: '/sales-orders', icon: ShoppingCart, roles: ['OWNER', 'MANAGER'] },
        { name: 'Invoices', path: '/invoices', icon: Receipt, roles: ['OWNER', 'MANAGER'] },
      ],
    },
    {
      section: 'ORGANIZATION',
      items: [
        { name: 'Members', path: '/members', icon: UserCog, roles: ['OWNER', 'HR'] },
        { name: 'Billing & Plan', path: '/billing', icon: CreditCard, roles: ['OWNER'] },
      ],
    },
  ];

  // Resolve dynamic breadcrumb from active route
  const activeBreadcrumb = (() => {
    for (const group of menuSections) {
      const matched = group.items.find((item) => item.path === location.pathname);
      if (matched) {
        const sectionTitle =
          group.section.charAt(0) + group.section.slice(1).toLowerCase();
        return { section: sectionTitle, page: matched.name };
      }
    }
    return { section: 'Overview', page: 'Dashboard' };
  })();

  // Close workspace dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (orgDropdownRef.current && !orgDropdownRef.current.contains(e.target)) {
        setIsOrgMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K to focus search input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const roleSubtitle =
    userRole === 'OWNER'
      ? 'Plant Operations Head / Owner'
      : userRole === 'MANAGER'
      ? 'Production Manager'
      : userRole === 'HR'
      ? 'Human Resources'
      : 'Floor Operator';

  return (
    <div className="min-h-screen flex bg-[#faf7f2] text-[#2b170e] font-sans">
      {/* Sidebar - Exact same as before */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 select-none flex-col border-r border-[#e8dfd4] bg-[#f6f1ea] text-[#5a3e2b]">
        {/* Brand & Version Header */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-[#e8dfd4] px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#3b2213] text-white shadow-sm">
              <TreePine className="h-5 w-5" />
            </span>
            <span className="truncate font-serif text-[15px] font-bold text-[#2a1a10]">WoodCraft ERP</span>
          </div>
          <span className="shrink-0 rounded border border-[#e2d6c8] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5a3e2b]">
            v1.1
          </span>
        </div>

        {/* Scrollable Role-Filtered Navigation Links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 [scrollbar-color:#d9cbbb_transparent] [scrollbar-width:thin]">
          {menuSections.map((group, idx) => {
            const authorizedItems = group.items.filter((item) =>
              item.roles.includes(userRole)
            );

            if (authorizedItems.length === 0) return null;

            return (
              <div key={idx} className="space-y-0.5">
                <div className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a7b6f]">
                  {group.section}
                </div>
                {authorizedItems.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <button
                      key={link.path}
                      onClick={() => navigate(link.path)}
                      className={`group flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#3b2213] font-semibold text-white shadow-sm'
                          : 'text-[#5a3e2b] hover:bg-[#ece3d8] hover:text-[#2a1a10]'
                      }`}
                    >
                      <link.icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-[#8a6a52] group-hover:text-[#3b2213]'
                        }`}
                      />
                      <span className="truncate">{link.name}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer: Active Workspace + Log Out */}
        <div className="shrink-0 space-y-2 border-t border-[#e8dfd4] p-3">
          {currentOrg && (
            <div className="rounded-lg border border-[#e2d6c8] bg-white/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8a7b6f]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Workspace
                </span>
                <span className="rounded border border-[#e2d6c8] bg-[#f6f0e9] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3b2213]">
                  {userRole}
                </span>
              </div>
              <div className="mt-1.5 truncate font-serif text-sm font-bold text-[#2a1a10]">
                {currentOrg.name}
              </div>
              <button
                onClick={() => navigate('/select-org')}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#efe7dd] px-2 py-1.5 text-[11px] font-semibold text-[#3b2213] transition-colors hover:bg-[#e6dccf] cursor-pointer"
              >
                <Repeat className="h-3.5 w-3.5" />
                Switch Org
              </button>
            </div>
          )}

          <button
            onClick={() => logout()}
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            {isPending ? 'Logging out...' : 'Log Out'}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar - Harmonious Timber Theme */}
        <header className="h-16 bg-[#fcfaf7] border-b border-[#e6d9c6] flex items-center justify-between gap-4 px-4 lg:px-6 sticky top-0 z-30">
          {/* Left: Workspace Switcher Pill + Dynamic Breadcrumb */}
          <div className="flex items-center gap-4 min-w-0">
            {/* Workspace Selector Dropdown */}
            <div className="relative" ref={orgDropdownRef}>
              <button
                type="button"
                onClick={() => setIsOrgMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#f4ede4] hover:bg-[#ede3d6] border border-[#e2d4c0] transition-colors cursor-pointer text-left"
              >
                <span className="w-7 h-7 rounded-lg bg-[#3b1e0f] text-[#faf7f2] flex items-center justify-center font-bold text-xs shrink-0">
                  {currentOrg?.name?.charAt(0)?.toUpperCase() || 'W'}
                </span>
                <div className="min-w-0 max-w-[140px] sm:max-w-[175px]">
                  <div className="text-xs font-bold text-[#2b170e] truncate leading-tight">
                    {currentOrg?.name || 'Select Workspace'}
                  </div>
                  <div className="text-[10px] font-mono text-[#715440] uppercase tracking-wide truncate mt-0.5">
                    {currentPlan} PLAN • {userRole}
                  </div>
                </div>
                <ChevronsUpDown className="w-3.5 h-3.5 text-[#715440] shrink-0 ml-1" />
              </button>

              {/* Dropdown Menu */}
              {isOrgMenuOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-xl bg-white border border-[#e2d4c0] shadow-lg py-1.5 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#8c7462]">
                    Switch Organization
                  </div>
                  <div className="max-h-52 overflow-y-auto divide-y divide-[#f5efe6]">
                    {userMemberships.map((org) => {
                      const isCurrent = String(org._id) === String(currentOrg?._id);
                      return (
                        <button
                          key={org._id}
                          type="button"
                          onClick={() => {
                            switchOrg(org._id);
                            setIsOrgMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#faf6f0] text-[#2b170e] font-bold'
                              : 'text-[#543b2a] hover:bg-[#faf6f0]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate">{org.name}</div>
                            <div className="text-[10px] font-mono text-[#8c7462] uppercase">
                              {org.plan || 'FREE'} • {org.myRole || 'MEMBER'}
                            </div>
                          </div>
                          {isCurrent && <Check className="w-3.5 h-3.5 text-[#3b1e0f] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-[#efe6d8] mt-1 pt-1 px-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsOrgMenuOpen(false);
                        navigate('/select-org');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#3b1e0f] hover:bg-[#f5efe6] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New / Manage Workspaces</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Breadcrumb */}
            <div className="hidden md:flex items-center gap-1.5 text-xs">
              <span className="text-[#8c7462] font-medium">{activeBreadcrumb.section}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#b5a393]" />
              <span className="text-[#2b170e] font-bold">{activeBreadcrumb.page}</span>
            </div>
          </div>

          {/* Center: Search Input UI (Ctrl + K) */}
          <div className="hidden lg:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#8c7462] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members, roles, plants..."
                className="w-full pl-9 pr-16 py-2 rounded-xl bg-[#f5efe6] border border-[#e2d4c0] text-xs text-[#2b170e] placeholder-[#8c7462] focus:outline-none focus:bg-white focus:border-[#8b5a2b] transition-colors"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#eae0d2] border border-[#d6c5ae] text-[10px] font-mono font-semibold text-[#543b2a]">
                Ctrl K
              </kbd>
            </div>
          </div>

          {/* Right: Upgrade Plan, Notifications, Theme Toggle, User Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Upgrade Plan Button (Visible to all) */}
            <button
              type="button"
              onClick={() => navigate('/billing')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3b1e0f] hover:bg-[#2b170e] text-[#faf7f2] text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              <ArrowUpFromLine className="w-3.5 h-3.5" />
              <span>Upgrade Plan</span>
            </button>

            {/* Notification Bell Icon with Badge (UI Only) */}
            <button
              type="button"
              title="Notifications"
              className="relative p-2 rounded-lg text-[#543b2a] hover:bg-[#f4ede4] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#b91c1c] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                4
              </span>
            </button>

            {/* Theme Icon (UI Only) */}
            <button
              type="button"
              title="Theme"
              className="hidden sm:inline-flex p-2 rounded-lg text-[#543b2a] hover:bg-[#f4ede4] transition-colors cursor-pointer"
            >
              <Moon className="w-4 h-4" />
            </button>

            {/* Divider */}
            <div className="h-7 w-px bg-[#e6d9c6] hidden sm:block" />

            {/* User Profile Chip */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3b1e0f] text-[#faf7f2] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xl:block leading-tight">
                <div className="text-xs font-bold text-[#2b170e]">
                  {authUser?.name || 'WoodCraft Operator'}
                </div>
                <div className="text-[10px] font-mono text-[#715440] mt-0.5">
                  {roleSubtitle}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Outlet */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};