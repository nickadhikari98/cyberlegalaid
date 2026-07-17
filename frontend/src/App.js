import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth";
import Layout from "@/components/Layout";
import Landing from "@/pages/Landing";
import Report from "@/pages/Report";
import Preview from "@/pages/Preview";
import Dashboard from "@/pages/Dashboard";
import Lawyers from "@/pages/Lawyers";
import LawyerProfile from "@/pages/LawyerProfile";
import Consultation from "@/pages/Consultation";
import Admin from "@/pages/Admin";
import HowItWorks from "@/pages/HowItWorks";
import About from "@/pages/About";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/report" element={<Report />} />
            <Route path="/preview/:id" element={<Preview />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/lawyers" element={<Lawyers />} />
            <Route path="/lawyers/:id" element={<LawyerProfile />} />
            <Route path="/consultation/:lawyerId" element={<Consultation />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
