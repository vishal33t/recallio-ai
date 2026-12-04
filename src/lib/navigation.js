export const workspaceItems = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: "LayoutGrid",
    shortcut: "G O",
  },
  {
    name: "Ask Recallio",
    href: "/dashboard/ask",
    icon: "Sparkles",
    shortcut: "G A",
    badge: "AI",
  },
  {
    name: "Analytics",
    href: "/dashboard/analytics",
    icon: "BarChart3",
    shortcut: "G N",
  },
  {
    name: "All Memories",
    href: "/dashboard/memories",
    icon: "Layers",
    shortcut: "G M",
  },
  {
    name: "Reminders",
    href: "/dashboard/reminders",
    icon: "BellRing",
    shortcut: "G R",
  },
];

export const collectionItems = [
  {
    name: "Jobs",
    href: "/dashboard/jobs",
    icon: "Briefcase",
  },
  {
    name: "Internships",
    href: "/dashboard/internships",
    icon: "GraduationCap",
  },
  {
    name: "Courses",
    href: "/dashboard/courses",
    icon: "BookOpen",
  },
  {
    name: "Products",
    href: "/dashboard/products",
    icon: "ShoppingBag",
  },
  {
    name: "Events",
    href: "/dashboard/events",
    icon: "CalendarDays",
  },
  {
    name: "Other",
    href: "/dashboard/other",
    icon: "FolderClosed",
  },
];

export const navigationItems = [...workspaceItems, ...collectionItems];
