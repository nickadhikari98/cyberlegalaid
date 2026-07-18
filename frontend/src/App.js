import React, { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth";
import { initAnalytics, trackPageview } from "@/lib/analytics";
import Layout from "@/components/Layout";
import Landing from "@/pages/Landing";
import Services from "@/pages/Services";
import Pricing from "@/pages/Pricing";
import FAQs from "@/pages/FAQs";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Contact from "@/pages/Contact";
import About from "@/pages/About";
import Report from "@/pages/Report";
import Preview from "@/pages/Preview";
import Payment from "@/pages/Payment";
import PaymentSuccess from "@/pages/PaymentSuccess";
import Dashboard from "@/pages/Dashboard";
import Lawyers from "@/pages/Lawyers";
import LawyerProfile from "@/pages/LawyerProfile";
import Consultation from "@/pages/Consultation";
import Admin from "@/pages/Admin";
import AdsLanding from "@/pages/AdsLanding";
import LegalPage from "@/pages/LegalPage";

function PageviewTracker() {
  const location = useLocation();
  useEffect(() => { trackPageview(location.pathname + location.search); }, [location]);
  return null;
}

export default function App() {
  useEffect(() => { initAnalytics(); }, []);
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter>
          <PageviewTracker />
          <Toaster position="top-right" richColors closeButton />
          <Layout>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/services" element={<Services />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/faqs" element={<FAQs />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/report" element={<Report />} />
              <Route path="/preview/:id" element={<Preview />} />
              <Route path="/payment/:complaintId" element={<Payment />} />
              <Route path="/payment/success/:complaintId" element={<PaymentSuccess />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/lawyers" element={<Lawyers />} />
              <Route path="/lawyers/:id" element={<LawyerProfile />} />
              <Route path="/consultation/:lawyerId" element={<Consultation />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/ads/:slug" element={<AdsLanding />} />
              <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />
              <Route path="/refund-policy" element={<LegalPage kind="refund" />} />
              <Route path="/disclaimer" element={<LegalPage kind="disclaimer" />} />
              <Route path="/grievance-redressal" element={<LegalPage kind="grievance" />} />
              <Route path="/dpdp-privacy-notice" element={<LegalPage kind="dpdp" />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  );
}
