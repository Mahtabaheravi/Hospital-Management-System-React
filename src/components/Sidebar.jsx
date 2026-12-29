import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import logo from "../assets/Hospital logo.png";
import {faGauge, faUserDoctor, faUsers, faUserNurse, faHospital, faChevronDown,
  faFlask, faFileMedical, faCapsules, faBuilding, faCalendarDays, faCalendarCheck,
  faBed, faHeadset, faUserShield, faBell, faEnvelope, faComment, faCommentAlt,
  faCreditCard, faReceipt, faFileInvoice,
  faMoneyBill1Wave, faGear, faUserCircle, faFileLines, faDroplet, faRightFromBracket, faXmark,
} from "@fortawesome/free-solid-svg-icons";
const sections = [
  {
    title: "Overview",
    entries: [{ label: "Dashboard", to: "/", icon: faGauge, end: true }],
  },
  {
    title: "Clinical",
    entries: [
      {
        id: "hospital",
        label: "Hospital Management",
        icon: faHospital,
        items: [
          { label: "Doctors", to: "/doctors", icon: faUserDoctor },
          { label: "Patients", to: "/patients", icon: faUsers },
          { label: "Appointments", to: "/appointments", icon: faCalendarCheck },
          { label: "Departments", to: "/departments", icon: faBuilding },
          { label: "Doctor Schedule", to: "/doctorschedule", icon: faCalendarDays },
          { label: "Nurses", to: "/nurses", icon: faUserNurse },
        ],
      },
      {
        id: "medical",
        label: "Medical Services",
        icon: faFlask,
        items: [
          { label: "Medical Records", to: "/medicalrecords", icon: faFileMedical },
          { label: "Pharmacy", to: "/pharmacy", icon: faCapsules },
          { label: "Laboratory", to: "/laboratory", icon: faFlask },
          { label: "Blood Bank", to: "/bloodbank", icon: faDroplet },
        ],
      },
      {
        id: "resources",
        label: "Hospital Resources",
        icon: faBed,
        items: [
          { label: "Bed Management", to: "/bedmanagement", icon: faBed },
          { label: "Wards", to: "/wards", icon: faHospital },
        ],
      },
    ],
  },
  {
    title: "Administration",
    entries: [
      {
        id: "hr",
        label: "Human Resources",
        icon: faUsers,
        items: [
          { label: "Users", to: "/users", icon: faUsers },
          { label: "Admin", to: "/admin", icon: faUserShield },
          { label: "Doctors", to: "/hr/doctors", icon: faUserDoctor },
          { label: "Nurses", to: "/hr/nurses", icon: faUserNurse },
          { label: "Receptionists", to: "/receptionists", icon: faHeadset },
        ],
      },
      {
        id: "finance",
        label: "Finance",
        icon: faMoneyBill1Wave,
        items: [
          { label: "Invoice", to: "/invoice", icon: faFileInvoice },
          { label: "Billing", to: "/billing", icon: faReceipt },
          { label: "Payment", to: "/payment", icon: faCreditCard },
        ],
      },
    ],
  },
  {
    title: "Support",
    entries: [
      {
        id: "communication",
        label: "Communication",
        icon: faCommentAlt,
        items: [
          { label: "Chat", to: "/chat", icon: faComment },
          { label: "Email", to: "/email", icon: faEnvelope },
          { label: "Notifications", to: "/notifications", icon: faBell },
        ],
      },
      {
        id: "reports",
        label: "Reports",
        icon: faFileLines,
        items: [
          { label: "Account", to: "/account", icon: faUserCircle },
          { label: "Settings", to: "/settings", icon: faGear },
        ],
      },
    ],
  },
];
const defaultUser = { name: "Sharara Naderi", role: "Admin" };
const isPathActive = (pathname, to) => to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
const allGroups = sections.flatMap((s) => s.entries).filter((e) => e.items);
const isMobile = () => !window.matchMedia("(min-width: 1024px)").matches;
const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const iconBox = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[0.9rem] transition-colors";
export default function Sidebar({ open, setOpen, user = defaultUser, onLogout }) {
  const { pathname } = useLocation();
  const activeGroupId = allGroups.find((g) => g.items.some((i) => isPathActive(pathname, i.to)))?.id ?? "";
  const [openMenu, setOpenMenu] = useState(activeGroupId);
  useEffect(() => {
    if (activeGroupId) setOpenMenu(activeGroupId);
  }, [activeGroupId]);
  useEffect(() => {
    if (isMobile()) setOpen?.(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && isMobile() && setOpen?.(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);
  const handleGroup = (id) => {
    if (!open) {
      setOpen?.(true);
      setOpenMenu(id);
      return;
    }
    setOpenMenu((cur) => (cur === id ? "" : id));
  };
  return (
    <>
      <div onClick={() => setOpen?.(false)} aria-hidden="true"
        className={`fixed inset-0 z-40 bg-[var(--overlay)] transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside aria-label="Sidebar" className={`fixed inset-y-0 left-0 z-50 flex w-[var(--sidebar-w)] max-w-[85vw] flex-col overflow-hidden border-r border-[color:var(--border)] bg-[var(--bg-surface)] transition-[transform,width] duration-300 ease-out lg:static lg:z-auto lg:max-w-none lg:translate-x-0 lg:shadow-none ${ open
            ? "translate-x-0 shadow-[var(--shadow-lg)] lg:w-[var(--sidebar-w)]"
            : "-translate-x-full lg:w-[var(--sidebar-w-collapsed)]"
        }`}
      >
        <div
          className={`flex items-center gap-3 whitespace-nowrap bg-gradient-to-b from-[var(--brand-50)] to-[var(--bg-surface)] p-5 ${
            open ? "" : "justify-center px-2"
          }`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand-400)] to-[var(--brand-600)] shadow-[var(--shadow-brand)]">
            <img src={logo} alt="NEWLIFE Hospital Logo" className="h-8 w-8 object-contain" />
          </span>
          {open && (
            <>
              <div className="min-w-0 flex-1">
                <div className="text-lg font-bold leading-none text-[color:var(--brand-title)]">
                  NEWLIFE
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[color:var(--text-faint)]">
                  Hospital Management
                </div>
              </div>
              <button type="button" onClick={() => setOpen?.(false)} aria-label="Close menu" title="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[color:var(--text-muted)] transition-colors hover:bg-[var(--brand-100)] hover:text-[color:var(--brand-700)] lg:hidden"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </>
          )}
        </div>
        <nav aria-label="Main menu" className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-4">
          {sections.map((section, index) => (
            <div key={section.title}>
              {open ? (
                <div className="flex items-center gap-2 px-3 pb-2 pt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[color:var(--brand-600)] after:h-px after:flex-1 after:bg-[var(--brand-100)] after:content-['']">
                  {section.title}
                </div>
              ) : (
                index > 0 && <div className="mx-2 my-3 h-px bg-[var(--border)]" />
              )}
              {section.entries.map((entry) => {
                if (!entry.items) {
                  return (
                    <NavLink key={entry.to} to={entry.to} end={entry.end}
                      title={!open ? entry.label : undefined}
                      className={({ isActive }) => `group mb-0.5 flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                          open ? "" : "justify-center px-0"
                        } ${
                          isActive ? "bg-[var(--brand)] text-white shadow-[var(--shadow-brand)]" : "text-[color:var(--text-muted)] hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-700)]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={`${iconBox} ${
                              isActive ? "bg-white/20 text-white" : "bg-[var(--brand-50)] text-[color:var(--brand)] group-hover:bg-[var(--brand-100)]"
                            }`}
                          >
                            <FontAwesomeIcon icon={entry.icon} />
                          </span>
                          {open && <span>{entry.label}</span>}
                        </>
                      )}
                    </NavLink>
                  );
                }
                const isOpen = open && openMenu === entry.id;
                const hasActive = activeGroupId === entry.id;
                return (
                  <div key={entry.id}>
                    <button type="button" onClick={() => handleGroup(entry.id)}
                      title={!open ? entry.label : undefined}
                      aria-expanded={isOpen}
                      className={`group mb-0.5 flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                        open ? "" : "justify-center px-0"
                      } ${
                        isOpen ? "bg-[var(--brand-50)] font-semibold text-[color:var(--brand-700)]"
                          : "text-[color:var(--text-muted)] hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-700)]"
                      }`}
                    >
                      <span
                        className={`${iconBox} ${
                          hasActive ? "bg-[var(--brand)] text-white shadow-sm" : isOpen
                            ? "bg-[var(--brand-100)] text-[color:var(--brand)]"
                            : "bg-[var(--brand-50)] text-[color:var(--brand)] group-hover:bg-[var(--brand-100)]"
                        }`}
                      >
                        <FontAwesomeIcon icon={entry.icon} />
                      </span>
                      {open && (
                        <>
                          <span className="flex-1 truncate">{entry.label}</span>
                          <FontAwesomeIcon
                            icon={faChevronDown}
                            className={`mr-1 text-[0.65rem] transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-[color:var(--brand)]" : "text-[color:var(--text-faint)]"
                            }`}
                          />
                        </>
                      )}
                    </button>
                    {open && (
                      <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div aria-hidden={!isOpen}
                          className={`overflow-hidden transition-[visibility] duration-200 ${
                            isOpen ? "visible" : "invisible"
                          }`}
                        >
                          <ul className="mb-2 ml-[1.35rem] mt-1 space-y-px border-l-2 border-[color:var(--brand-100)] pl-3">
                            {entry.items.map((item) => (
                              <li key={item.to}>
                                <NavLink to={item.to} className={({ isActive }) =>
                                    `group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors ${
                                      isActive
                                        ? "bg-[var(--brand-100)] font-semibold text-[color:var(--brand-700)]"
                                        : "text-[color:var(--text-muted)] hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-700)]"
                                    }`
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      <FontAwesomeIcon
                                        icon={item.icon}
                                        className={`w-4 text-xs ${
                                          isActive ? "text-[color:var(--brand)]" : "text-[color:var(--text-faint)] group-hover:text-[color:var(--brand)]"
                                        }`}
                                      />
                                      <span>{item.label}</span>
                                    </>
                                  )}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-[color:var(--border)] p-3">
          <div className={`flex items-center gap-3 rounded-xl p-2 ${ open
                ? "border border-[color:var(--brand-100)] bg-[var(--brand-50)]"
                : "justify-center px-0"
            }`}
          >
            <span
              title={!open ? `${user.name} (${user.role})` : undefined}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white"
            >
              {initials(user.name)}
            </span>
            {open && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[color:var(--text-strong)]">
                    {user.name}
                  </p>
                  <p className="text-xs text-[color:var(--text-muted)]">{user.role}</p>
                </div>
                <button type="button" onClick={onLogout}
                  title="Logout"
                  aria-label="Logout"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[color:var(--text-faint)] transition-colors hover:bg-white hover:text-[color:var(--danger)]"
                >
                  <FontAwesomeIcon icon={faRightFromBracket} />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}