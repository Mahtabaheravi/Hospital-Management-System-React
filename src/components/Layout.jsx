import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Calendar from "./calendar/Calendar.jsx";
const DESKTOP = "(min-width: 1024px)";
export default function Layout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() =>
    window.matchMedia(DESKTOP).matches
  );
  const [showCalender, setShowCalender] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const onChange = (e) => {
      setOpen(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
    };
  }, []);
  return (
    <>
      <div className="flex h-screen overflow-hidden bg-[var(--bg-page)]">
        <Sidebar open={open} setOpen={setOpen}/>
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar setOpen={setOpen} setShowCalender={setShowCalender}/>
          <main key={pathname} className="flex-1 min-h-0 min-w-0 overflow-y-auto p-2 text-gray-900 dark:text-gray-100 [animation:var(--anim-page)] sm:p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
      {showCalender && (
        <Calendar onClose={() => setShowCalender(false)}/>
      )}
    </>
  );
}