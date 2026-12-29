import StaffPage from "../../components/HumanResources/StaffPage.jsx";
import { faUsers } from "@fortawesome/free-solid-svg-icons";
const roles = ["Admin", "Doctor", "Nurse", "Receptionist", "Pharmacist", "Lab Technician"];
const fields = [
  { name: "name", label: "Full Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "role", label: "Role", type: "select", options: roles, required: true },
  { name: "password", label: "Password", type: "password", secret: true },
  { name: "createdDate", label: "Created Date", type: "date" },
  { name: "lastLogin", label: "Last Login", type: "date" },
  { name: "status", label: "Status", type: "select", options: ["Active", "Inactive"], required: true },
];
const columns = [
  { key: "role", label: "Role" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "lastLogin", label: "Last Login" },
  { key: "createdDate", label: "Created" },
];
export default function Users() {
  return (
    <StaffPage
      title="Users"
      singular="User"
      icon={faUsers}
      idPrefix="USR"
      resource="users"
      columns={columns}
      fields={fields}
      extraFilter={{ key: "role", label: "Roles", options: roles }}
    />
  );
}