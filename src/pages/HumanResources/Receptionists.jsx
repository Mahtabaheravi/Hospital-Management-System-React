import StaffPage from "../../components/HumanResources/StaffPage.jsx";
import { faHeadset } from "@fortawesome/free-solid-svg-icons";
const shifts = ["Morning", "Evening", "Night"];
const desks = ["Main Entrance", "Emergency Desk", "OPD Desk", "Billing Desk"];
const fields = [
  { name: "name", label: "Full Name", required: true },
  { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
  { name: "dob", label: "Date of Birth", type: "date" },
  { name: "desk", label: "Desk / Location", type: "select", options: desks, required: true },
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
  { key: "desk", label: "Desk" },
  { key: "shift", label: "Shift" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
];
export default function Receptionists() {
  return (
    <StaffPage
      title="Receptionists"
      singular="Receptionist"
      icon={faHeadset}
      idPrefix="REC"
      resource="receptionists"
      columns={columns}
      fields={fields}
      extraFilter={{ key: "shift", label: "Shifts", options: shifts }}
    />
  );
}