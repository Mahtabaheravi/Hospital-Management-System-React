import React from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Dashbord from "./pages/Dashbord.jsx";
import Doctors from "./pages/Doctors/Doctors.jsx"
import Chat from "./Pages/Chat";
import Email from "./Pages/Email";
import HRUsers from "./pages/HumanResources/Users.jsx";

import HRDoctors from "./pages/HumanResources/Doctors.jsx";
import HRNurses from "./pages/HumanResources/Nurses.jsx";
import HRReceptionists from "./pages/HumanResources/Receptionists.jsx";
import HRAdmin from "./pages/HumanResources/Admin.jsx";



export default function App() {
  return (
    
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashbord />} />
          <Route path="/chat" element={<Chat />}
           />
          <Route path="/email" element={<Email />}
           /> 
           <Route path="/doctors" element={<Doctors />}
           /> 
          <Route path="/users" element={<HRUsers />} />
          <Route path="/admin" element={<HRAdmin />} />
          <Route path="/hr/doctors" element={<HRDoctors />} />
          <Route path="/hr/nurses" element={<HRNurses />} />
          <Route path="/receptionists" element={<HRReceptionists />} />
        </Route>
      </Routes>
    </BrowserRouter>
   
  );
}