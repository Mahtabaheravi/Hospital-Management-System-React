import StaffPage from "../../components/HumanResources/StaffPage.jsx";
import { faUserNurse } from "@fortawesome/free-solid-svg-icons";
const shifts = ["Morning", "Evening", "Night"];
const wards = ["General Ward", "ICU", "Emergency", "Maternity", "Pediatrics", "Surgery"];
const fields = [
  { name: "name", label: "Full Name", required: true },
  { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
  { name: "dob", label: "Date of Birth", type: "date" },
  { name: "qualification", label: "Qualification" },
  { name: "licenseNo", label: "License Number", required: true },
  { name: "ward", label: "Ward", type: "select", options: wards, required: true },
  { name: "shift", label: "Shift", type: "select", options: shifts, required: true },
  { name: "joinDate", label: "Joining Date", type: "date" },
  { name: "phone", label: "Phone", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "emergencyContact", label: "Emergency Contact" },
  { name: "salary", label: "Salary ($)", type: "number" },
  { name: "address", label: "Address", type: "textarea", full: true },
  { name: "status", label: "Status", type: "select", options: ["Active", "On Leave", "Inactive"], required: true },
];
const columns = [
  { key: "ward", label: "Ward" },
  { key: "shift", label: "Shift" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
];
export default function Nurses() {
  return (
    <StaffPage
      title="Nurses"
      singular="Nurse"
      icon={faUserNurse}
      idPrefix="NUR"
      resource="nurses"
      columns={columns}
      fields={fields}
      extraFilter={{ key: "shift", label: "Shifts", options: shifts }}
    />
  );
}