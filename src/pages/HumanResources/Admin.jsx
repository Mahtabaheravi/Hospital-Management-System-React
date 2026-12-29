import StaffPage from "../../components/HumanResources/StaffPage.jsx";
import { faUserShield } from "@fortawesome/free-solid-svg-icons";
const levels = ["Super Admin", "Admin"];
const fields = [
  { name: "name", label: "Full Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "adminLevel", label: "Admin Level", type: "select", options: levels, required: true },
  { name: "permissions", label: "Permissions", type: "select", options: ["Full Access", "Patients & Appointments", "Finance & Reports", "HR Only"], required: true },
  { name: "lastLogin", label: "Last Login", type: "date" },
  { name: "address", label: "Address", type: "textarea", full: true },
  { name: "status", label: "Status", type: "select", options: ["Active", "Inactive"], required: true },
];
const columns = [
  { key: "adminLevel", label: "Admin Level" },
  { key: "permissions", label: "Permissions" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "lastLogin", label: "Last Login" },
];
export default function Admin() {
  return (
    <StaffPage
      title="Admin"
      singular="Admin"
      icon={faUserShield}
      idPrefix="ADM"
      resource="admins"
      columns={columns}
      fields={fields}
      extraFilter={{ key: "adminLevel", label: "Levels", options: levels }}
      canDelete={(r) => r.adminLevel !== "Super Admin"}
    />
  );
}