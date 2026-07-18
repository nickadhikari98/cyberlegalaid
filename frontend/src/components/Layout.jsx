import React from "react";
import DisclaimerBanner from "./DisclaimerBanner";
import Header from "./Header";
import Footer from "./Footer";
import WhatsAppFloat from "./WhatsAppFloat";
import ExitIntent from "./ExitIntent";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DisclaimerBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <ExitIntent />
    </div>
  );
}
