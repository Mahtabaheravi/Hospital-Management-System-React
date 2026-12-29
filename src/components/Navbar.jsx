import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faBars, faMagnifyingGlass, faCommentDots, faCalendarDays,
  faBell, faChevronDown, faCircleUser, faGear, faRightFromBracket,
  faCheckDouble, faCalendarCheck, faFlask, faBed,
} from "@fortawesome/free-solid-svg-icons";
const user = { name: "Sharara Naderi", role: "Admin" };
const sampleNotifications = [
  { id: 1, icon: faCalendarCheck, tone: "bg-[var(--brand-100)] text-[color:var(--brand-600)]", text: "New appointment booked with Dr. Karimi", time: "5 min ago" },
  { id: 2, icon: faFlask, tone: "bg-[var(--success-soft)] text-[color:var(--success)]", text: "Lab results are ready for patient P-102", time: "32 min ago" },
  { id: 3, icon: faBed, tone: "bg-[var(--warning-soft)] text-[color:var(--warning)]", text: "ICU is at 90% bed capacity", time: "2 hours ago" },
];

const iconBtn ="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-[color:var(--text-muted)] transition-colors hover:bg-[var(--brand-50)] hover:text-[color:var(--brand)]";
const panel = "absolute right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[color:var(--border)] bg-[var(--bg-surface)] text-[color:var(--text)] shadow-[var(--shadow-lg)] [animation:var(--anim-pop)]";
const menuItem = "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-[color:var(--text-muted)] transition-colors hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-600)]";
const menuItemDanger = "flex w-full items-center gap-3 border-t border-[color:var(--border)] px-4 py-2.5 text-left text-sm text-[color:var(--text-muted)] transition-colors hover:bg-[var(--danger-soft)] hover:text-[color:var(--danger)]";
const initials = (name = "") => name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
function Navbar({ setOpen, setShowCalender, onLogout }) {
  const [menu, setMenu] = useState(null); // "notifications" | "profile" | null
  const [unread, setUnread] = useState(sampleNotifications.length);
  const [query, setQuery] = useState("");
  const rightRef = useRef(null);
  const searchRef = useRef(null);
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  useEffect(() => {
    if (!menu) return;
    const onDown = (e) => {
      if (rightRef.current && !rightRef.current.contains(e.target)) setMenu(null);
    };
    const onKey = (e) => e.key === "Escape" && setMenu(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const toggle = (name) => setMenu((m) => (m === name ? null : name));
  const handleSearch = (e) => {
    e.preventDefault();
    console.log("search:", query);
  };
  return (
    <header className="flex h-[var(--navbar-h)] shrink-0 items-center gap-3 border-b border-[color:var(--border)] bg-[var(--bg-surface)] px-4 sm:px-6">
      <button type="button" onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle sidebar" className={iconBtn}
      >
        <FontAwesomeIcon icon={faBars} />
      </button>
      <form onSubmit={handleSearch} role="search" className="relative hidden w-full max-w-md md:block">
        <FontAwesomeIcon icon={faMagnifyingGlass}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[color:var(--text-faint)]"
        />
        <input ref={searchRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patients, doctors, appointments"
          aria-label="Search"
          className="peer h-9 w-full rounded-lg border border-transparent bg-[var(--bg-muted)] px-9 text-sm text-[color:var(--text-strong)] outline-none transition placeholder:text-[color:var(--text-faint)] focus:border-[color:var(--brand-400)] focus:bg-white focus:ring-2 focus:ring-[color:var(--brand-ring)]"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[color:var(--border-strong)] bg-[var(--bg-surface)] px-1.5 text-xs text-[color:var(--text-faint)] peer-focus:hidden">/</kbd>
      </form>
      <div ref={rightRef} className="ml-auto flex items-center gap-1">
        <span className="mr-2 hidden rounded-lg bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-medium text-[color:var(--text-muted)] lg:block">
          {today}
        </span>
        <Link to="/chat" title="Chat" aria-label="Chat" className={`${iconBtn} hidden sm:inline-flex`}>
          <FontAwesomeIcon icon={faCommentDots} />
        </Link>
        <button type="button"
          onClick={() => setShowCalender(true)}
          title="Calendar"
          aria-label="Calendar"
          className={`${iconBtn} hidden sm:inline-flex`}
        >
          <FontAwesomeIcon icon={faCalendarDays} />
        </button>
        <div className="relative">
          <button type="button"
            onClick={() => toggle("notifications")}
            title="Notifications"
            aria-label="Notifications"
            aria-expanded={menu === "notifications"}
            className={iconBtn}
          >
            <FontAwesomeIcon icon={faBell} />
            {unread > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-bold text-white ring-2 ring-[color:var(--bg-surface)]">
                {unread}
              </span>
            )}
          </button>

          {menu === "notifications" && (
            <div className={`${panel} w-80 max-w-[90vw]`}>
              <div className="flex items-center justify-between border-b border-[color:var(--border)] px-4 py-3">
                <h3 className="text-sm font-semibold text-[color:var(--text-strong)]">Notifications</h3>
                <button type="button" onClick={() => setUnread(0)}
                  className="text-xs text-[color:var(--brand)] hover:underline"
                >
                  <FontAwesomeIcon icon={faCheckDouble} /> Mark all as read
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto">
                {sampleNotifications.map((n) => (
                  <div key={n.id} className="flex gap-3 border-b border-[color:var(--border)] px-4 py-3 last:border-0 hover:bg-[var(--brand-50)]">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.tone}`}>
                      <FontAwesomeIcon icon={n.icon} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-[color:var(--text-strong)]">{n.text}</p>
                      <p className="text-xs text-[color:var(--text-faint)]">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/notifications" onClick={() => setMenu(null)}
                className="block border-t border-[color:var(--border)] py-2.5 text-center text-sm font-medium text-[color:var(--brand)] hover:bg-[var(--brand-50)]"
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>
        <div className="relative ml-1">
          <button type="button"
            onClick={() => toggle("profile")}
            aria-expanded={menu === "profile"}
            aria-label="Profile menu"
            className="flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-[var(--bg-hover)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white">
              {initials(user.name)}
            </span>
            <span className="hidden text-left leading-tight lg:block">
              <span className="block text-sm font-medium text-[color:var(--text-strong)]">{user.name}</span>
              <span className="block text-xs text-[color:var(--text-muted)]">{user.role}</span>
            </span>
            <FontAwesomeIcon icon={faChevronDown} className="hidden text-[0.7rem] text-[color:var(--text-faint)] lg:block"/>
          </button>
          {menu === "profile" && (
            <div className={`${panel} w-56`}>
              <div className="border-b border-[color:var(--border)] px-4 py-3">
                <p className="text-sm font-semibold text-[color:var(--text-strong)]">{user.name}</p>
                <p className="text-xs text-[color:var(--text-muted)]">{user.role}</p>
              </div>
              <Link to="/account" onClick={() => setMenu(null)} className={menuItem}>
                <FontAwesomeIcon icon={faCircleUser} fixedWidth /> My Profile
              </Link>
              <Link to="/settings" onClick={() => setMenu(null)} className={menuItem}>
                <FontAwesomeIcon icon={faGear} fixedWidth /> Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenu(null);
                  onLogout?.();
                }}
                className={menuItemDanger}
              >
                <FontAwesomeIcon icon={faRightFromBracket} fixedWidth /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
export default Navbar;