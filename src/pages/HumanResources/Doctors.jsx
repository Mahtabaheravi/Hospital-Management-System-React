import StaffPage from "../../components/HumanResources/StaffPage.jsx";
import { faUserDoctor } from "@fortawesome/free-solid-svg-icons";
const departments = [
  "Cardiology", "Neurology", "Pediatrics", "Orthopedics",
  "Dermatology", "Gynecology", "Emergency", "Radiology",
];
const fields = [
  { name: "name", label: "Full Name", required: true },
  { name: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
  { name: "dob", label: "Date of Birth", type: "date" },
  { name: "specialization", label: "Specialization", required: true },
  { name: "department", label: "Department", type: "select", options: departments, required: true },
  { name: "qualification", label: "Qualification" },
  { name: "licenseNo", label: "License Number", required: true },
  { name: "experience", label: "Experience (years)", type: "number" },
  { name: "fee", label: "Consultation Fee ($)", type: "number" },
  { name: "phone", label: "Phone", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "joinDate", label: "Joining Date", type: "date" },
  { name: "address", label: "Address", type: "textarea", full: true },
  { name: "status", label: "Status", type: "select", options: ["Active", "On Leave", "Inactive"], required: true },
];
const columns = [
  { key: "specialization", label: "Specialization" },
  { key: "department", label: "Department" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "experience", label: "Experience", render: (v) => (v ? `${v} yrs` : "-") },
];
export default function Doctors() {
  return (
    <StaffPage
      title="Doctors"
      singular="Doctor"
      icon={faUserDoctor}
      idPrefix="DOC"
      resource="doctors"
      columns={columns}
      fields={fields}
      extraFilter={{ key: "department", label: "Departments", options: departments }}
    />
  );
}