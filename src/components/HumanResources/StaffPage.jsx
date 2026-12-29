import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faPlus, faMagnifyingGlass, faEye, faEyeSlash,
  faPen, faTrash, faXmark, faChevronLeft, faChevronRight,
  faFileExport, faUsers, faCircleCheck, faCircleXmark,
  faClock, faTableList, faTableCellsLarge, faSort, faSortUp,
  faSortDown, faTriangleExclamation, faInbox, faEnvelope,
  faPhone, faSliders, faTableColumns, faArrowUpWideShort,
  faArrowDownWideShort, faCopy, faRotateLeft, faCheck,
  faAngleLeft, faAngleRight, faFileCsv, faFileCode, faIdBadge,
} from "@fortawesome/free-solid-svg-icons";
import { api } from "../../api/api";
const STATUS_ICON = { Active: faCircleCheck, "On Leave": faClock, Inactive: faCircleXmark };
const PAGE_SIZES = [5, 10, 25, 50];
const inputClass = "w-full rounded-lg border border-[color:var(--border)] bg-white px-3 py-2 text-sm text-[color:var(--text-strong)] outline-none transition placeholder:text-[color:var(--text-faint)] focus:border-[color:var(--brand-400)] focus:ring-2 focus:ring-[color:var(--brand-ring)]";
const btnPrimary = "rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--brand-600)]";
const btnSoft = "rounded-lg bg-[var(--brand-50)] px-4 py-2 text-sm font-medium text-[color:var(--brand-700)] hover:bg-[var(--brand-100)]";
const btnGhost = "rounded-lg border border-[color:var(--border)] bg-white px-4 py-2 text-sm font-medium text-[color:var(--text-muted)] hover:bg-[var(--bg-hover)]";
const toolBtn = "flex h-9 items-center gap-2 rounded-lg border border-[color:var(--border)] bg-white px-3 text-sm text-[color:var(--text-muted)] hover:border-[color:var(--brand-200)] hover:text-[color:var(--brand-600)]";

const actBase = "flex h-8 w-8 items-center justify-center rounded-lg transition-colors";
const actView = `${actBase} bg-[var(--brand-50)] text-[color:var(--brand-600)] hover:bg-[var(--brand-100)]`;
const actEdit = `${actBase} bg-[var(--success-soft)] text-[color:var(--success)] hover:brightness-95`;
const actDelete = `${actBase} bg-[var(--danger-soft)] text-[color:var(--danger)] hover:brightness-95`;
const initials = (name = "") => name .split(" ") .filter(Boolean) .map((w) => w[0]) .slice(0, 2) .join("") .toUpperCase();
const toISO = (d) => d.toISOString().slice(0, 10);
function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}
function passwordStrength(v = "") {
  let s = 0;
  if (v.length >= 8) s++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++;
  if (/\d/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  return s;
}
const isSame = (a = {}, b = {}) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if ((a[k] ?? "") !== (b[k] ?? "")) return false;
  return true;
};
const sectionOf = (f) => f.section || (["email", "phone"].includes(f.name) ? "Contact" : f.name === "status" ? "Status" : "General");
const sectionRank = (t) => (t === "General" ? 0 : t === "Contact" ? 1 : t === "Status" ? 99 : 2);
function groupFields(list) {
  const map = new Map();
  list.forEach((f) => {
    const t = sectionOf(f);
    if (!map.has(t)) map.set(t, []);
    map.get(t).push(f);
  });
  return [...map.entries()].sort((a, b) => sectionRank(a[0]) - sectionRank(b[0]));
}
function Avatar({ name, size = "h-9 w-9 text-xs", solid = false }) {
  return (
    <span
      className={`${size} flex shrink-0 items-center justify-center rounded-full font-bold ${
        solid ? "bg-[var(--brand)] text-white" : "bg-[var(--brand-100)] text-[color:var(--brand-700)]"
      }`}
    >{initials(name)}
    </span>
  );
}
function StatusBadge({ value }) {
  return (
    <span
      data-status={value}
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--st-soft)] px-2.5 py-1 text-xs font-medium text-[color:var(--st-text)]"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--st)]" />
      {value}
    </span>
  );
}
function Chip({ value }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-md bg-[var(--brand-50)] px-2 py-0.5 text-xs font-medium text-[color:var(--brand-700)]">
      {value}
    </span>
  );
}
function Popover({ button, children, align = "right", width = "w-56" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      {button({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className={`absolute z-30 mt-2 ${align === "right" ? "right-0" : "left-0"} ${width} rounded-xl border border-[color:var(--border)] bg-white p-1.5 text-[color:var(--text)] shadow-xl`}>
          {typeof children === "function" ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  );
}

/*view,add,edit*/
function Modal({ onClose, escDisabled, width = "max-w-2xl", children }) {
  const [shown, setShown] = useState(false);
  const closeRef = useRef(onClose);
  const escRef = useRef(escDisabled);
  closeRef.current = onClose;
  escRef.current = escDisabled;
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e) => e.key === "Escape" && !escRef.current && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onMouseDown={() => closeRef.current()}
        className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-200 ${ shown ? "opacity-100" : "opacity-0"}`}
      />
      <div role="dialog" aria-modal="true"
        className={`relative flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl border-t-4 border-[color:var(--brand)] bg-white shadow-2xl transition duration-200 ${
          shown ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
/*delete*/
function Dialog({ onClose, children }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">{children}</div>
    </div>
  );
}
function SectionTitle({ children }) {
  return (
    <h4 className="mb-3 mt-6 flex items-center gap-3 text-sm font-semibold text-[color:var(--brand-700)] first:mt-0">
      {children}
      <span className="h-px flex-1 bg-[var(--brand-100)]" />
    </h4>
  );
}
export default function StaffPage({title, singular, icon, idPrefix, resource, columns, fields, extraFilter,
  canDelete = () => true,
}) {
  const storeKey = `staffpage:${idPrefix}`;
  const [prefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storeKey) || "{}");
    } catch {
      return {};
    }
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const load = async () => {
   setLoading(true);
   setLoadError("");
   try {
     setData(await api.list(resource));
   } catch {
     setLoadError("Could not load data. Make sure the JSON server is running on port 3001.");
   } finally {
     setLoading(false);
   }
  };
  useEffect(() => {
    load();
  }, [resource]);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState("All");
  const [filters, setFilters] = useState({});
  const [dates, setDates] = useState({ from: "", to: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState({ key: "", dir: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(prefs.pageSize || PAGE_SIZES[0]);
  const [view, setView] = useState(prefs.view || "table");
  const [hiddenCols, setHiddenCols] = useState(prefs.hiddenCols || []);
  const [selected, setSelected] = useState([]);
  const [panel, setPanel] = useState(null);
  const [form, setForm] = useState({});
  const [baseForm, setBaseForm] = useState({});
  const [formKey, setFormKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [discardAsk, setDiscardAsk] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const searchRef = useRef(null);
  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify({ view, pageSize, hiddenCols }));
    } catch {
    }
  }, [storeKey, view, pageSize, hiddenCols]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.action ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [toast]);
  const showToast = (msg, type = "success", action) => setToast({ msg, type, action });
  const fieldMap = useMemo(() => Object.fromEntries(fields.map((f) => [f.name, f])), [fields]);
  const STATUSES = fieldMap.status?.options ?? ["Active", "On Leave", "Inactive"];
  const selectFilters = useMemo(() => {
    const list = fields
      .filter((f) => f.type === "select" && f.name !== "status")
      .map((f) => ({ key: f.name, label: f.label, options: f.options }));
    if (extraFilter && !list.some((f) => f.key === extraFilter.key)) {
      list.unshift({ key: extraFilter.key, label: extraFilter.label, options: extraFilter.options });
    }
    return list;
  }, [fields, extraFilter]);
  const dateField = fields.find(
    (f) => f.type === "date" && ["joinDate", "createdDate"].includes(f.name)
  );
  const visibleColumns = columns.filter((c) => !hiddenCols.includes(c.key));
  const sortOptions = useMemo(() => {
    const opts = [
      { key: "name", label: "Name" },
      { key: "id", label: "ID" },
      ...columns.map((c) => ({ key: c.key, label: c.label })),
      ...(dateField ? [{ key: dateField.name, label: dateField.label }] : []),
      { key: "status", label: "Status" },
    ];
    return opts.filter((o, i) => opts.findIndex((x) => x.key === o.key) === i);
  }, [columns, dateField]);
  const baseFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      if (q) {
        const hay = [r.id, ...fields.filter((f) => !f.secret).map((f) => r[f.name])]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      for (const f of selectFilters) {
        if (filters[f.key] && r[f.key] !== filters[f.key]) return false;
      }
      if (dateField) {
        const d = r[dateField.name];
        if (dates.from && (!d || d < dates.from)) return false;
        if (dates.to && (!d || d > dates.to)) return false;
      }
      return true;
    });
  }, [data, search, filters, dates, fields, selectFilters, dateField]);
  const filtered = useMemo(
    () => (statusTab === "All" ? baseFiltered : baseFiltered.filter((r) => r.status === statusTab)),
    [baseFiltered, statusTab]
  );
  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    return [...filtered].sort(
      (a, b) =>
        String(a[sort.key] ?? "").localeCompare(String(b[sort.key] ?? ""), undefined, {
          numeric: true,
        }) * (sort.dir === "asc" ? 1 : -1)
    );
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, totalPages);
  const rows = sorted.slice((current - 1) * pageSize, current * pageSize);
  useEffect(() => setPage(1), [search, filters, dates, statusTab]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const chips = [
    ...(search ? [{ key: "search", label: `Search: "${search}"`, clear: () => setSearch("") }] : []),
    ...(statusTab !== "All"
      ? [{ key: "status", label: `Status: ${statusTab}`, clear: () => setStatusTab("All") }]
      : []),
    ...selectFilters
      .filter((f) => filters[f.key])
      .map((f) => ({
        key: f.key,
        label: `${f.label}: ${filters[f.key]}`,
        clear: () => setFilter(f.key, ""),
      })),
    ...(dateField && (dates.from || dates.to)
      ? [
          {
            key: "dates",
            label: `${dateField.label}: ${dates.from || "..."} to ${dates.to || "..."}`,
            clear: () => setDates({ from: "", to: "" }),
          },
        ]
      : []),
  ];
  const panelFilterCount = chips.filter((c) => !["search", "status"].includes(c.key)).length;
  const resetAll = () => {
    setSearch("");
    setFilters({});
    setDates({ from: "", to: "" });
    setStatusTab("All");
  };
  const applyPreset = (kind) => {
    const now = new Date();
    if (kind === "30") {
      const from = new Date();
      from.setDate(from.getDate() - 30);
      setDates({ from: toISO(from), to: toISO(now) });
    } else if (kind === "year") {
      setDates({ from: `${now.getFullYear()}-01-01`, to: toISO(now) });
    } else {
      setDates({ from: "", to: "" });
    }
  };
  const toggleSort = (key) =>
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  const total = data.length;
  const countOf = (s) => data.filter((r) => r.status === s).length;
  const statCards = [
  { label: `Total ${title}`, tab: "All", value: total, icon: faUsers },
  ...STATUSES.map((s) => ({
    label: s,
    tab: s,
    value: countOf(s),
    icon: STATUS_ICON[s] || faCircleCheck,
  })),
  ];
  const allPageSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const toggleAllPage = () => {
    const ids = rows.map((r) => r.id);
    setSelected((s) => allPageSelected ? s.filter((id) => !ids.includes(id)) : [...new Set([...s, ...ids])]
    );
  };
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const bulkStatus = async (s) => {
  const prev = data;
  const ids = selected;
  setData((d) => d.map((r) => (ids.includes(r.id) ? { ...r, status: s } : r)));
  try {
    await Promise.all(ids.map((id) => api.patch(resource, id, { status: s })));
    showToast(`${ids.length} ${title.toLowerCase()} set to ${s}`);
    setSelected([]);
  } catch {
    setData(prev);
    showToast("Could not update status", "error");
  }
};
const setStatusOf = async (id, s) => {
  const prev = data;
  setData((d) => d.map((r) => (r.id === id ? { ...r, status: s } : r)));
  try {
    await api.patch(resource, id, { status: s });
    showToast(`Status changed to ${s}`);
  } catch {
    setData(prev);
    showToast("Could not change status", "error");
  }
};
  const viewRecord = panel && panel.mode !== "add" ? data.find((r) => r.id === panel.id) : null;
  const viewIndex = viewRecord ? sorted.findIndex((r) => r.id === viewRecord.id) : -1;
  const dirty = panel && panel.mode !== "view" && !isSame(form, baseForm);
  const openView = (id) => {
    setDiscardAsk(false);
    setPanel({ mode: "view", id });
  };
  const openAdd = () => {
    const base = { status: "Active" };
    setForm(base);
    setBaseForm(base);
    setErrors({});
    setShowPw(false);
    setDiscardAsk(false);
    setFormKey((k) => k + 1);
    setPanel({ mode: "add" });
  };
  const openEdit = (record) => {
    setForm({ ...record });
    setBaseForm({ ...record });
    setErrors({});
    setShowPw(false);
    setDiscardAsk(false);
    setFormKey((k) => k + 1);
    setPanel({ mode: "edit", id: record.id });
  };
  const goTo = (offset) => {
    const next = sorted[viewIndex + offset];
    if (next) openView(next.id);
  };
  const doLeave = (target) => {
    setDiscardAsk(false);
    if (target === "view" && panel?.id) setPanel({ mode: "view", id: panel.id });
    else setPanel(null);
  };
  const leave = (target) => {
    if (dirty) setDiscardAsk(target);
    else doLeave(target);
  };
  const requestClose = () => {
    if (!panel) return;
    if (panel.mode === "view") setPanel(null);
    else leave("close");
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setDiscardAsk(false);
  };
  const validate = () => {
    const er = {};
    fields.forEach((f) => {
      const v = String(form[f.name] ?? "").trim();
      if (f.required && !v) er[f.name] = `${f.label} is required`;
      else if (f.type === "email" && v && !/^\S+@\S+\.\S+$/.test(v))
        er[f.name] = "Enter a valid email";
    });
    return er;
  };
  const save = async (another = false) => {
  const er = validate();
  setErrors(er);
  if (Object.keys(er).length) return;
  setSaving(true);
  try {
    if (panel.mode === "add") {
      const maxNum = data.reduce(
        (m, r) => Math.max(m, parseInt(String(r.id).split("-")[1], 10) || 0),
        0
      );
      const id = `${idPrefix}-${String(maxNum + 1).padStart(3, "0")}`;
      const created = await api.create(resource, { ...form, id });
      setData((d) => [created, ...d]);
      showToast(`${singular} added successfully`);
      if (another) {
        const base = { status: "Active" };
        setForm(base);
        setBaseForm(base);
        setErrors({});
        setFormKey((k) => k + 1);
        return;
      }
      setPanel(null);
    } else {
      const updated = await api.update(resource, form.id, form);
      setData((d) => d.map((r) => (r.id === updated.id ? updated : r)));
      showToast(`${singular} updated successfully`);
      setPanel({ mode: "view", id: updated.id });
    }
  } catch {
    showToast("Could not save. Check the server and try again", "error");
  } finally {
    setSaving(false);
  }
};
  const askDeleteOne = (record) => setToDelete([record]);
  const askDeleteSelected = () => {
    const list = data.filter((r) => selected.includes(r.id) && canDelete(r));
    if (!list.length) return showToast("The selected items cannot be deleted", "error");
    setToDelete(list);
  };
   const restore = async (items) => {
  try {
    await Promise.all(items.map(({ record }) => api.create(resource, record)));
    setData((d) => {
      const arr = [...d];
      items.forEach(({ record, index }) => arr.splice(Math.min(index, arr.length), 0, record));
      return arr;
    });
  } catch {
    showToast("Could not undo. Please try again", "error");
  }
};
const confirmDelete = async () => {
  const ids = toDelete.map((r) => r.id);
  const items = data .map((record, index) => ({ record, index }))
   .filter((x) => ids.includes(x.record.id));
  setSaving(true);
  try {
    await Promise.all(ids.map((id) => api.remove(resource, id)));
    setData((d) => d.filter((r) => !ids.includes(r.id)));
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    setPanel(null);
    showToast(ids.length === 1 ? `${singular} deleted` : `${ids.length} ${title.toLowerCase()} deleted`, "success",
      { label: "Undo", onClick: () => { restore(items); setToast(null); } }
    );
  } catch {
    showToast("Could not delete. Please try again.", "error");
  } finally {
    setSaving(false);
    setToDelete(null);
  }
};
  const exportFile = (kind) => {
    const list = selected.length ? sorted.filter((r) => selected.includes(r.id)) : sorted;
    const exportFields = fields.filter((f) => !f.secret);
    let content, mime, ext;
    if (kind === "json") {
      content = JSON.stringify(
        list.map((r) => ({id: r.id, ...Object.fromEntries(exportFields.map((f) => [f.name, r[f.name] ?? ""])),
        })),
        null,
        2
      );
      mime = "application/json";
      ext = "json";
    } else {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const header = ["ID", ...exportFields.map((f) => f.label)];
      const keys = ["id", ...exportFields.map((f) => f.name)];
      content = "\ufeff" + [header.map(esc).join(","), ...list.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
      mime = "text/csv;charset=utf-8";
      ext = "csv";
    }
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${list.length} ${title.toLowerCase()} exported as ${ext.toUpperCase()}`);
  };
  const copyText = (text, label = "Copied to clipboard") => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => showToast(label))
      .catch(() => showToast("Could not copy", "error"));
  };
  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey || panel || toDelete) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "n") {
        e.preventDefault();
        openAdd();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [panel, toDelete]);
  const renderCell = (r, c) => {
    if (c.render) return c.render(r[c.key], r);
    const v = r[c.key];
    if (!v) return <span className="text-[color:var(--text-faint)]">-</span>;
    if (fieldMap[c.key]?.type === "select") return <Chip value={v} />;
    return v;
  };
  const rowActions = (r) => (
    <div className="flex gap-1.5">
      <button title="View" aria-label="View" onClick={() => openView(r.id)} className={actView}>
        <FontAwesomeIcon icon={faEye} />
      </button>
      <button title="Edit" aria-label="Edit" onClick={() => openEdit(r)} className={actEdit}>
        <FontAwesomeIcon icon={faPen} />
      </button>
      {canDelete(r) && (
        <button title="Delete" aria-label="Delete" onClick={() => askDeleteOne(r)} className={actDelete}>
          <FontAwesomeIcon icon={faTrash} />
        </button>
      )}
    </div>
  );
  const SortHead = ({ k, label }) => (
    <th className="sticky top-0 z-10 bg-[var(--brand-700)] px-3 py-3 text-xs font-semibold text-white">
      <button onClick={() => toggleSort(k)} className="flex items-center gap-1.5 whitespace-nowrap hover:text-[color:var(--brand-100)]">
        {label}
        <FontAwesomeIcon icon={sort.key === k ? (sort.dir === "asc" ? faSortUp : faSortDown) : faSort} className={sort.key === k ? "text-white" : "text-white/40"}/>
      </button>
    </th>
  );

  const renderField = (f, i) => {
    const err = errors[f.name];
    const cls = `${inputClass} ${err ? "!border-red-400" : ""}`;
    const isStatus = f.name === "status" && f.type === "select";
    return (
      <div key={f.name} className={f.full || isStatus ? "sm:col-span-2" : ""}>
        <label className="mb-1 block text-sm text-[color:var(--text-muted)]">
          {f.label}
          {f.required && <span className="text-red-500"> *</span>}
        </label>
        {isStatus ? (
          <div className="flex rounded-xl bg-[var(--bg-muted)] p-1">
            {f.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => {
                  setForm((x) => ({ ...x, status: o }));
                  setErrors((er) => ({ ...er, status: "" }));
                }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition ${
                  form.status === o
                    ? "bg-white text-[color:var(--brand-700)] shadow-sm"
                    : "text-[color:var(--text-muted)] hover:text-[color:var(--text-strong)]"
                }`}
              >
                <span data-status={o} className="h-2 w-2 rounded-full bg-[var(--st)]" />
                {o}
              </button>
            ))}
          </div>
        ) : f.type === "select" ? (
          <select name={f.name} value={form[f.name] || ""} onChange={handleChange} className={cls}>
            <option value="">Select {f.label.toLowerCase()}</option>
            {f.options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        ) : f.type === "textarea" ? (
          <textarea name={f.name} rows={2} value={form[f.name] || ""} onChange={handleChange} className={cls} />
        ) : f.type === "password" ? (
          <>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                name={f.name}
                value={form[f.name] || ""}
                onChange={handleChange}
                className={`${cls} pr-10`}
              />
              <button type="button" onClick={() => setShowPw((v) => !v)} aria-label="Show or hide password" className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--text-faint)] hover:text-[color:var(--brand-600)]">
                <FontAwesomeIcon icon={showPw ? faEyeSlash : faEye} />
              </button>
            </div>
            {form[f.name] && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 flex-1 rounded-full ${
                        passwordStrength(form[f.name]) >= n
                          ? ["", "bg-red-500", "bg-orange-500", "bg-[var(--brand-400)]", "bg-green-500"][
                              passwordStrength(form[f.name])
                            ]
                          : "bg-[var(--bg-muted)]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-[color:var(--text-faint)]">
                  {["Too short", "Weak", "Fair", "Good", "Strong"][passwordStrength(form[f.name])]}
                </span>
              </div>
            )}
          </>
        ) : (
          <input
            type={f.type || "text"}
            name={f.name}
            value={form[f.name] || ""}
            onChange={handleChange}
            autoFocus={i === 0}
            className={cls}
          />
        )}
        {err && <p className="mt-1 text-xs text-red-500">{err}</p>}
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-50)] text-lg text-[color:var(--brand-600)]">
            <FontAwesomeIcon icon={icon} />
          </span>
          <div>
            <h2 className="text-xl font-bold leading-tight text-[color:var(--text-strong)]">{title}</h2>
            <p className="text-sm text-[color:var(--text-muted)]">Human Resources / {title}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Popover width="w-56"
            button={({ toggle }) => (
              <button onClick={toggle} className={`${toolBtn} !h-10 !px-4`}>
                <FontAwesomeIcon icon={faFileExport} />
                Export{selected.length > 0 && ` (${selected.length})`}
              </button>
            )}
          >
            {(close) => (
              <>
                <button onClick={() => { exportFile("csv"); close(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-700)]">
                  <FontAwesomeIcon icon={faFileCsv} className="text-green-600" /> CSV (opens in Excel)
                </button>
                <button onClick={() => { exportFile("json"); close(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--brand-50)] hover:text-[color:var(--brand-700)]">
                  <FontAwesomeIcon icon={faFileCode} className="text-[color:var(--brand)]" /> JSON
                </button>
                <p className="px-3 pb-1 pt-2 text-xs text-[color:var(--text-faint)]">
                  {selected.length ? "Selected rows only" : "All filtered rows"}
                </p>
              </>
            )}
          </Popover>
          <button onClick={openAdd} className={`${btnPrimary} flex h-10 items-center gap-2 shadow-sm`}>
            <FontAwesomeIcon icon={faPlus} /> Add {singular}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
  {statCards.map((s) => {
    const pct = total ? Math.round((s.value / total) * 100) : 0;
    const active = statusTab === s.tab;

    return (
      <button
        key={s.label}
        data-status={s.tab}
        onClick={() => setStatusTab(active && s.tab !== "All" ? "All" : s.tab)}
        aria-pressed={active}
        className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
          active
            ? "border-transparent ring-2 ring-[color:var(--st)]"
            : "border-[color:var(--border)]"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--st-soft)] text-lg text-[color:var(--st-text)]">
            <FontAwesomeIcon icon={s.icon} />
          </span>
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-tight text-[color:var(--text-strong)]">
              {s.value}
            </p>
            <p className="truncate text-xs text-[color:var(--text-muted)]">
              {s.label}
            </p>
          </div>
          <span className="ml-auto self-start text-xs font-medium text-[color:var(--text-faint)]">
            {pct}%
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
          <div className="h-full rounded-full bg-[var(--st)]" style={{ width: `${pct}%` }}/>
        </div>
      </button>
    );
  })}
</div>

      <div className="rounded-2xl border border-[color:var(--border)] bg-white p-4 shadow-md">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[color:var(--text-faint)]" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${title.toLowerCase()} by name, ID, email, phone...`}
              className={`${inputClass} pl-9 pr-10`}
            />
            {search ? (
              <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-2 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full text-[color:var(--text-faint)] hover:bg-[var(--bg-muted)]">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[color:var(--border)] px-1.5 text-xs text-[color:var(--text-faint)]">/</kbd>
            )}
          </div>

          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`${toolBtn} ${
              showFilters || panelFilterCount
                ? "!border-[color:var(--brand-200)] !bg-[var(--brand-50)] !text-[color:var(--brand-700)]"
                : ""
            }`}
          >
            <FontAwesomeIcon icon={faSliders} /> Filters
            {panelFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand)] px-1 text-xs text-white">
                {panelFilterCount}
              </span>
            )}
          </button>
          <div className="flex h-9 items-center overflow-hidden rounded-lg border border-[color:var(--border)] bg-white">
            <select
              value={sort.key}
              onChange={(e) => setSort((s) => ({ ...s, key: e.target.value }))}
              aria-label="Sort by"
              className="cursor-pointer bg-transparent py-2 pl-3 pr-1 text-sm text-[color:var(--text-muted)] outline-none"
            >
              <option value="">Sort: Default</option>
              {sortOptions.map((o) => (
                <option key={o.key} value={o.key}>Sort: {o.label}</option>
              ))}
            </select>
            <button
              onClick={() => setSort((s) => ({ ...s, dir: s.dir === "asc" ? "desc" : "asc" }))}
              title={sort.dir === "asc" ? "Ascending" : "Descending"}
              aria-label="Toggle sort direction"
              disabled={!sort.key}
              className="h-9 w-9 text-[color:var(--text-muted)] hover:text-[color:var(--brand-600)] disabled:opacity-40"
            >
              <FontAwesomeIcon icon={sort.dir === "asc" ? faArrowUpWideShort : faArrowDownWideShort} />
            </button>
          </div>
          <Popover
            width="w-56"
            button={({ toggle }) => (
              <button onClick={toggle} title="Show or hide columns" className={toolBtn}>
                <FontAwesomeIcon icon={faTableColumns} />
                <span className="hidden sm:inline">Columns</span>
              </button>
            )}
          >
            <p className="px-3 pb-1 pt-1.5 text-xs font-semibold text-[color:var(--text-faint)]">Show columns</p>
            {columns.map((c) => {
              const on = !hiddenCols.includes(c.key);
              return (
                <label key={c.key} className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 text-sm hover:bg-[var(--brand-50)]">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => setHiddenCols((h) => (on ? [...h, c.key] : h.filter((k) => k !== c.key)))}
                    className="accent-[var(--brand)]"
                  />
                  {c.label}
                </label>
              );
            })}
          </Popover>
          <div className="flex h-9 rounded-lg border border-[color:var(--border)] bg-white p-0.5">
            {[["table", faTableList, "Table view"],
              ["grid", faTableCellsLarge, "Card view"],
            ].map(([key, ic, label]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                title={label}
                aria-label={label}
                className={`w-8 rounded-md text-sm ${
                  view === key ? "bg-[var(--brand-50)] text-[color:var(--brand-600)]"
                    : "text-[color:var(--text-faint)] hover:text-[color:var(--text-muted)]"
                }`}
              >
                <FontAwesomeIcon icon={ic} />
              </button>
            ))}
          </div>
        </div>
        {showFilters && (
          <div className="mb-3 rounded-xl border border-[color:var(--brand-100)] bg-[var(--brand-50)] p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {selectFilters.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-xs font-medium text-[color:var(--text-muted)]">{f.label}</span>
                  <select value={filters[f.key] || ""} onChange={(e) => setFilter(f.key, e.target.value)} className={inputClass}>
                    <option value="">All</option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </label>
              ))}
              {dateField && (
                <div className="sm:col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[color:var(--text-muted)]">{dateField.label}</span>
                  <div className="flex items-center gap-2">
                    <input type="date" value={dates.from} onChange={(e) => setDates((d) => ({ ...d, from: e.target.value }))} className={inputClass} aria-label="From date" />
                    <span className="text-xs text-[color:var(--text-faint)]">to</span>
                    <input type="date" value={dates.to} onChange={(e) => setDates((d) => ({ ...d, to: e.target.value }))} className={inputClass} aria-label="To date" />
                  </div>
                  <div className="mt-2 flex gap-2 text-xs">
                    <button onClick={() => applyPreset("30")} className="rounded-md bg-white px-2 py-1 text-[color:var(--text-muted)] ring-1 ring-[color:var(--border)] hover:text-[color:var(--brand-600)]">Last 30 days</button>
                    <button onClick={() => applyPreset("year")} className="rounded-md bg-white px-2 py-1 text-[color:var(--text-muted)] ring-1 ring-[color:var(--border)] hover:text-[color:var(--brand-600)]">This year</button>
                    <button onClick={() => applyPreset("clear")} className="rounded-md px-2 py-1 text-[color:var(--text-faint)] hover:text-red-500">Clear dates</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {chips.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <span key={c.key} className="flex items-center gap-2 rounded-full bg-[var(--brand-50)] py-1 pl-3 pr-1.5 text-xs font-medium text-[color:var(--brand-700)] ring-1 ring-[color:var(--brand-100)]">
                {c.label}
                <button onClick={c.clear} aria-label={`Remove ${c.label}`} className="h-5 w-5 rounded-full hover:bg-[var(--brand-100)]">
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </span>
            ))}
            <button onClick={resetAll} className="text-xs font-medium text-[color:var(--text-faint)] hover:text-red-500">
              Clear all
            </button>
          </div>
        )}

        {selected.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--brand-100)] bg-[var(--brand-50)] px-4 py-2.5 text-sm text-[color:var(--brand-700)]">
            <div className="flex items-center gap-3">
              <span className="font-semibold">{selected.length} selected</span>
              {selected.length < sorted.length && (
                <button onClick={() => setSelected(sorted.map((r) => r.id))} className="text-xs underline hover:text-[color:var(--brand-600)]">
                  Select all {sorted.length}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Popover
                width="w-44"
                button={({ toggle }) => (
                  <button onClick={toggle} className="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-[color:var(--brand-100)] hover:bg-[var(--brand-100)]">
                    Set status
                  </button>
                )}
              >
                {(close) =>
                  STATUSES.map((s) => (
                    <button key={s} onClick={() => { bulkStatus(s); close(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--brand-50)]">
                      <span data-status={s} className="h-2 w-2 rounded-full bg-[var(--st)]" />
                    </button>
                  ))
                }
              </Popover>
              <button onClick={() => exportFile("csv")} className="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-[color:var(--brand-100)] hover:bg-[var(--brand-100)]">
                Export
              </button>
              <button onClick={askDeleteSelected} className="rounded-lg bg-white px-3 py-1.5 font-medium text-red-500 ring-1 ring-[color:var(--brand-100)] hover:bg-red-50">
                <FontAwesomeIcon icon={faTrash} /> Delete
              </button>
              <button onClick={() => setSelected([])} aria-label="Clear selection" className="h-8 w-8 rounded-full hover:bg-[var(--brand-100)]">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
          </div>
        )}

         {loading ? (
         <div className="space-y-3 py-2" aria-busy="true">
          {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
           ))}
         </div>
        ) : loadError ? (
        <div className="py-16 text-center">
          <span className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-3xl text-red-500">
          <FontAwesomeIcon icon={faTriangleExclamation} />
          </span>
          <p className="font-semibold text-[color:var(--text)]">Something went wrong</p>
          <p className="mb-5 text-sm text-[color:var(--text-muted)]">{loadError}</p>
          <button onClick={load} className={btnPrimary}>Try again</button>
        </div>
         ) : rows.length === 0 ? (
          <div className="py-16 text-center text-[color:var(--text-faint)]">
            <span className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--brand-50)] text-3xl text-[color:var(--brand-400)]">
              <FontAwesomeIcon icon={faInbox} />
            </span>
            <p className="font-semibold text-[color:var(--text)]">
              No {statusTab !== "All" ? `${statusTab.toLowerCase()} ` : ""}
              {title.toLowerCase()} found
            </p>
            <p className="mb-5 text-sm">
              {chips.length ? "Nothing matches these filters. Try removing some of them."
                : `Add your first ${singular.toLowerCase()} to get started.`}
            </p>
            {chips.length ? (
              <button onClick={resetAll} className={btnSoft}>Clear all filters</button>
            ) : (
              <button onClick={openAdd} className={btnPrimary}>Add {singular}</button>
            )}
          </div>
        ) : view === "table" ? (
          <div className={`max-h-[62vh] overflow-auto rounded-xl border border-[color:var(--border)]`}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="sticky top-0 z-10 w-10 bg-[var(--brand-700)] px-3 py-3">
                    <input type="checkbox" checked={allPageSelected} onChange={toggleAllPage} aria-label="Select all on this page" className="accent-white" />
                  </th>
                  <SortHead k="name" label="Name" />
                  {visibleColumns.map((c) => (
                    <SortHead key={c.key} k={c.key} label={c.label} />
                  ))}
                  <SortHead k="status" label="Status" />
                  <th className="sticky top-0 z-10 bg-[var(--brand-700)] px-3 py-3 text-right text-xs font-semibold text-white">Actions</th>
                </tr>
              </thead>
              <tbody className="text-[color:var(--text)]">
                {rows.map((r) => (
                  <tr key={r.id} className={`border-t border-[color:var(--border)] transition-colors hover:bg-[var(--brand-50)]/60 ${selected.includes(r.id) ? "!bg-[var(--brand-50)]" : ""}`}>
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleOne(r.id)} aria-label={`Select ${r.name}`} className="accent-[var(--brand)]" />
                    </td>
                    <td className="px-3 py-3">
                      <button onClick={() => openView(r.id)} className="flex items-center gap-3 whitespace-nowrap text-left">
                        <Avatar name={r.name} />
                        <span>
                          <span className="block font-semibold text-[color:var(--text-strong)] hover:text-[color:var(--brand-600)]">{r.name}</span>
                          <span className="block text-xs text-[color:var(--text-faint)]">{r.id}</span>
                        </span>
                      </button>
                    </td>
                    {visibleColumns.map((c) => (
                      <td key={c.key} className="whitespace-nowrap px-3 py-3">{renderCell(r, c)}</td>
                    ))}
                    <td className="px-3 py-3"><StatusBadge value={r.status} /></td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end">{rowActions(r)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((r) => {
              const tagCol = visibleColumns.find((c) => fieldMap[c.key]?.type === "select");
              return (
                <div key={r.id} className={`rounded-xl border p-4 transition hover:shadow-md ${selected.includes(r.id) ? "border-[color:var(--brand-400)] bg-[var(--brand-50)]" : "border-[color:var(--border)] bg-white"}`}>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <button onClick={() => openView(r.id)} className="flex min-w-0 items-center gap-3 text-left">
                      <Avatar name={r.name} size="h-12 w-12 text-sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-[color:var(--text-strong)]">{r.name}</span>
                        <span className="block text-xs text-[color:var(--text-faint)]">{r.id}</span>
                      </span>
                    </button>
                    <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleOne(r.id)} aria-label={`Select ${r.name}`} className="mt-1 accent-[var(--brand)]" />
                  </div>

                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <StatusBadge value={r.status} />
                    {tagCol && r[tagCol.key] && <Chip value={r[tagCol.key]} />}
                  </div>

                  <dl className="mb-3 space-y-1.5 text-sm">
                    {visibleColumns
                      .filter((c) => c !== tagCol)
                      .slice(0, 4)
                      .map((c) => (
                        <div key={c.key} className="flex justify-between gap-3">
                          <dt className="text-[color:var(--text-faint)]">{c.label}</dt>
                          <dd className="truncate text-right text-[color:var(--text)]">{renderCell(r, c)}</dd>
                        </div>
                      ))}
                  </dl>

                  <div className="flex items-center justify-between border-t border-[color:var(--border)] pt-3">
                    <div className="flex gap-1.5">
                      {r.phone && (
                        <a href={`tel:${r.phone}`} title="Call" className={actView}>
                          <FontAwesomeIcon icon={faPhone} />
                        </a>
                      )}
                      {r.email && (
                        <a href={`mailto:${r.email}`} title="Email" className={actView}>
                          <FontAwesomeIcon icon={faEnvelope} />
                        </a>
                      )}
                    </div>
                    {rowActions(r)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {rows.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[color:var(--text-muted)]">
            <div className="flex items-center gap-3">
              <p>
                Showing <b className="text-[color:var(--text-strong)]">{(current - 1) * pageSize + 1}</b> to{" "}
                <b className="text-[color:var(--text-strong)]">{Math.min(current * pageSize, sorted.length)}</b> of{" "}
                <b className="text-[color:var(--text-strong)]">{sorted.length}</b>
              </p>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                aria-label="Rows per page"
                className="rounded-lg border border-[color:var(--border)] px-2 py-1 text-sm outline-none"
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page" className="h-8 w-8 rounded-lg bg-[var(--bg-muted)] hover:text-[color:var(--brand-600)] disabled:opacity-40">
                <FontAwesomeIcon icon={faChevronLeft} />
              </button>
              {getPages(current, totalPages).map((n, i) =>
                n === "..." ? (
                  <span key={`dots-${i}`} className="w-8 text-center">...</span>
                ) : (
                  <button key={n} onClick={() => setPage(n)} className={`h-8 w-8 rounded-lg ${n === current ? "bg-[var(--brand)] text-white shadow-sm" : "bg-[var(--bg-muted)] hover:text-[color:var(--brand-600)]"}`}>
                    {n}
                  </button>
                )
              )}
              <button disabled={current === totalPages} onClick={() => setPage(current + 1)} aria-label="Next page" className="h-8 w-8 rounded-lg bg-[var(--bg-muted)] hover:text-[color:var(--brand-600)] disabled:opacity-40">
                <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>
          </div>
        )}
      </div>
      {panel && (panel.mode === "add" || viewRecord) && (
        <Modal onClose={requestClose} escDisabled={!!toDelete}>
          {panel.mode === "view" && viewRecord && (
            <>
              <div className="flex shrink-0 items-start gap-4 border-b border-[color:var(--border)] px-6 py-5">
                <Avatar name={viewRecord.name} size="h-16 w-16 text-xl" solid />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-lg font-bold text-[color:var(--text-strong)]">{viewRecord.name}</h3>
                  <p className="mb-2 text-sm text-[color:var(--text-muted)]">{singular} · {viewRecord.id}</p>
                  <StatusBadge value={viewRecord.status} />
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => goTo(-1)} disabled={viewIndex <= 0} aria-label="Previous" title="Previous" className={`${actView} disabled:opacity-30`}>
                    <FontAwesomeIcon icon={faAngleLeft} />
                  </button>
                  <button onClick={() => goTo(1)} disabled={viewIndex < 0 || viewIndex >= sorted.length - 1} aria-label="Next" title="Next" className={`${actView} disabled:opacity-30`}>
                    <FontAwesomeIcon icon={faAngleRight} />
                  </button>
                  <button onClick={() => setPanel(null)} aria-label="Close" title="Close" className={`${actBase} bg-[var(--bg-muted)] text-[color:var(--text-muted)] hover:bg-[var(--border)]`}>
                    <FontAwesomeIcon icon={faXmark} />
                  </button>
                </div>
              </div>

              <div className={`min-h-0 flex-1 overflow-y-auto px-6 py-5`}>
                <div className="grid grid-cols-3 gap-2">
                  {viewRecord.phone ? (
                    <a href={`tel:${viewRecord.phone}`} className="flex flex-col items-center gap-1 rounded-xl bg-[var(--brand-50)] py-3 text-xs font-medium text-[color:var(--brand-700)] hover:bg-[var(--brand-100)]">
                      <FontAwesomeIcon icon={faPhone} /> Call
                    </a>
                  ) : (
                    <span className="flex flex-col items-center gap-1 rounded-xl bg-[var(--bg-muted)] py-3 text-xs text-[color:var(--text-faint)]"><FontAwesomeIcon icon={faPhone} /> Call</span>
                  )}
                  {viewRecord.email ? (
                    <a href={`mailto:${viewRecord.email}`} className="flex flex-col items-center gap-1 rounded-xl bg-[var(--brand-50)] py-3 text-xs font-medium text-[color:var(--brand-700)] hover:bg-[var(--brand-100)]">
                      <FontAwesomeIcon icon={faEnvelope} /> Email
                    </a>
                  ) : (
                    <span className="flex flex-col items-center gap-1 rounded-xl bg-[var(--bg-muted)] py-3 text-xs text-[color:var(--text-faint)]"><FontAwesomeIcon icon={faEnvelope} /> Email</span>
                  )}
                  <button onClick={() => copyText(viewRecord.id, `${viewRecord.id} copied`)} className="flex flex-col items-center gap-1 rounded-xl bg-[var(--brand-50)] py-3 text-xs font-medium text-[color:var(--brand-700)] hover:bg-[var(--brand-100)]">
                    <FontAwesomeIcon icon={faIdBadge} /> Copy ID
                  </button>
                </div>
                {fieldMap.status && (
                  <>
                    <SectionTitle>Status</SectionTitle>
                    <div className="flex rounded-xl bg-[var(--bg-muted)] p-1">
                      {fieldMap.status.options.map((s) => (
                        <button
                          key={s}
                          onClick={() => viewRecord.status !== s && setStatusOf(viewRecord.id, s)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition ${
                            viewRecord.status === s
                              ? "bg-white text-[color:var(--brand-700)] shadow-sm"
                              : "text-[color:var(--text-muted)] hover:text-[color:var(--text-strong)]"
                          }`}
                        >
                          <span data-status={s} className="h-2 w-2 rounded-full bg-[var(--st)]" />
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {groupFields(
                  fields.filter((f) => !["name", "status"].includes(f.name) && !f.secret)
                ).map(([sectionTitle, list]) => (
                  <div key={sectionTitle}>
                    <SectionTitle>{sectionTitle}</SectionTitle>
                    <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                      {list.map((f) => {
                        const v = viewRecord[f.name];
                        const copyable = ["email", "phone"].includes(f.name) && v;
                        return (
                          <div key={f.name} className={`flex items-start justify-between gap-4 border-b border-[color:var(--border)] py-2.5 ${f.full ? "sm:col-span-2" : ""}`}>
                            <dt className="shrink-0 text-sm text-[color:var(--text-muted)]">{f.label}</dt>
                            <dd className="flex min-w-0 items-center gap-2 text-right text-sm font-medium text-[color:var(--text-strong)]">
                              {v ? (
                                f.type === "select" ? <Chip value={v} /> : <span className="break-words">{v}</span>
                              ) : (
                                <span className="text-[color:var(--text-faint)]">-</span>
                              )}
                              {copyable && (
                                <button onClick={() => copyText(v)} title="Copy" aria-label={`Copy ${f.label}`} className="h-6 w-6 shrink-0 rounded-md bg-[var(--brand-50)] text-xs text-[color:var(--brand-600)] hover:bg-[var(--brand-100)]">
                                  <FontAwesomeIcon icon={faCopy} />
                                </button>
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[color:var(--border)] bg-[var(--bg-page)] px-6 py-4">
                {canDelete(viewRecord) ? (
                  <button onClick={() => askDeleteOne(viewRecord)} className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100">
                    <FontAwesomeIcon icon={faTrash} /> Delete
                  </button>
                ) : (
                  <span />
                )}
                <button onClick={() => openEdit(viewRecord)} className={`${btnPrimary} flex items-center gap-2`}>
                  <FontAwesomeIcon icon={faPen} /> Edit {singular}
                </button>
              </div>
            </>
          )}
          {panel.mode !== "view" && (
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault();
                save(false);
              }}
              noValidate
            >
              <div className="flex shrink-0 items-start gap-4 border-b border-[color:var(--border)] px-6 py-5">
                {panel.mode === "edit" ? (
                  <Avatar name={form.name || singular} size="h-16 w-16 text-xl" solid />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand)] text-xl text-white">
                    <FontAwesomeIcon icon={faPlus} />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-[color:var(--text-strong)]">
                    {panel.mode === "add" ? `Add ${singular}` : `Edit ${singular}`}
                  </h3>
                  <p className="text-sm text-[color:var(--text-muted)]">
                    {panel.mode === "edit" ? `${form.name || ""} · ${form.id}` : "Fields marked * are required"}
                  </p>
                  {dirty && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[color:var(--brand-600)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" /> Unsaved changes
                    </p>
                  )}
                </div>
                <button type="button" onClick={requestClose} aria-label="Close" title="Close" className={`${actBase} bg-[var(--bg-muted)] text-[color:var(--text-muted)] hover:bg-[var(--border)]`}>
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>

              <div key={formKey} className={`min-h-0 flex-1 overflow-y-auto px-6 py-5`}>
                {groupFields(fields).map(([sectionTitle, list]) => (
                  <div key={sectionTitle}>
                    <SectionTitle>{sectionTitle}</SectionTitle>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {list.map((f) => renderField(f, fields.indexOf(f)))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="shrink-0 border-t border-[color:var(--border)] bg-[var(--bg-page)] px-6 py-4">
                {discardAsk ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-sm font-medium text-[color:var(--text-strong)]">
                      <FontAwesomeIcon icon={faTriangleExclamation} className="text-orange-500" />
                      Discard your changes?
                    </p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setDiscardAsk(false)} className={btnGhost}>Keep editing</button>
                      <button type="button" onClick={() => doLeave(discardAsk)} className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600">
                        Discard
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-red-500">
                      {Object.values(errors).some(Boolean) && "Please fix the highlighted fields."}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => leave(panel.mode === "edit" ? "view" : "close")} className={btnGhost}>
                        Cancel
                      </button>
                      {panel.mode === "add" && (
                        <button type="button" onClick={() => save(true)} className={btnSoft}>
                          Save and add another
                        </button>
                      )}
                      <button type="submit" disabled={saving} className={`${btnPrimary} disabled:opacity-60`}>
                        {saving ? "Saving..." : panel.mode === "add" ? `Save ${singular}` : "Save changes"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}
        </Modal>
      )}
      {toDelete && (
        <Dialog onClose={() => setToDelete(null)}>
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-2xl text-red-500">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </span>
          <h3 className="mb-1 text-lg font-bold text-[color:var(--text-strong)]">
            {toDelete.length === 1 ? `Delete ${singular}?` : `Delete ${toDelete.length} ${title}?`}
          </h3>
          <p className="mb-6 text-sm text-[color:var(--text-muted)]">
            {toDelete.length === 1
              ? `${toDelete[0].name} will be removed.`
              : `${toDelete.length} ${title.toLowerCase()} will be removed.`}{" "}
            You can undo this right after.
          </p>
          <div className="flex justify-center gap-2">
            <button onClick={() => setToDelete(null)} className={btnGhost}>Cancel</button>
            <button onClick={confirmDelete} className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600">
              Delete
            </button>
          </div>
        </Dialog>
      )}
      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-[70] flex items-center gap-3 rounded-xl bg-[var(--text-strong)] px-4 py-3 text-sm text-white shadow-2xl">
          <FontAwesomeIcon
            icon={toast.type === "error" ? faCircleXmark : faCheck}
            className={toast.type === "error" ? "text-red-300" : "text-green-400"}
          />
          <span>{toast.msg}</span>
          {toast.action && (
            <button onClick={toast.action.onClick} className="flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1 font-medium hover:bg-white/25">
              <FontAwesomeIcon icon={faRotateLeft} /> {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}