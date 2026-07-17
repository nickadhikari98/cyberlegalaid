import React from "react";
import { WhatsappLogo } from "@phosphor-icons/react";

export default function WhatsAppFloat() {
  return (
    <a
      data-testid="whatsapp-float-btn"
      href="https://wa.me/919812345678?text=Hi%2C%20I%20need%20help%20filing%20a%20cybercrime%20complaint."
      target="_blank" rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-lg hover:brightness-95"
      aria-label="Chat with us on WhatsApp"
    >
      <WhatsappLogo size={20} weight="fill" />
      <span className="text-sm font-semibold hidden sm:inline">WhatsApp Support</span>
    </a>
  );
}
