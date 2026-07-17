// Cybercrime categories used across the app
export const FRAUD_CATEGORIES = [
  { key: "upi_fraud", label: "UPI Fraud", icon: "CurrencyInr", desc: "Money debited via UPI without authorisation." },
  { key: "bank_fraud", label: "Bank Fraud", icon: "Bank", desc: "Unauthorised access or transfer from your bank account." },
  { key: "credit_card_fraud", label: "Credit Card Fraud", icon: "CreditCard", desc: "Unknown charges or cloned credit card." },
  { key: "debit_card_fraud", label: "Debit Card Fraud", icon: "CreditCard", desc: "Debit card misused or skimmed." },
  { key: "online_shopping_fraud", label: "Online Shopping Fraud", icon: "ShoppingBag", desc: "Paid for an order that never arrived, or fake product delivered." },
  { key: "investment_scam", label: "Fake Investment Scam", icon: "TrendUp", desc: "Ponzi schemes, fake trading apps, WhatsApp stock tips." },
  { key: "crypto_scam", label: "Crypto Scam", icon: "CurrencyBtc", desc: "Fake exchange, rug-pull, wallet drainer." },
  { key: "digital_arrest_scam", label: "Digital Arrest Scam", icon: "Alarm", desc: "Fake CBI/Customs/Police calls threatening arrest." },
  { key: "sextortion", label: "Sextortion", icon: "Warning", desc: "Blackmail using intimate images or video calls." },
  { key: "blackmail", label: "Online Blackmail", icon: "Prohibit", desc: "Threats demanding money or favours online." },
  { key: "whatsapp_scam", label: "WhatsApp Scam", icon: "WhatsappLogo", desc: "Impersonation, OTP fraud, job scam on WhatsApp." },
  { key: "telegram_scam", label: "Telegram Scam", icon: "PaperPlaneTilt", desc: "Fake channels, task-based scams, trading groups." },
  { key: "instagram_scam", label: "Instagram Scam", icon: "InstagramLogo", desc: "Fake reels ads, morphing, account takeover." },
  { key: "facebook_fraud", label: "Facebook Fraud", icon: "FacebookLogo", desc: "Marketplace fraud, romance scams, cloned profiles." },
  { key: "identity_theft", label: "Identity Theft", icon: "IdentificationCard", desc: "Someone opened a loan or SIM using your identity." },
  { key: "phishing", label: "Phishing", icon: "EnvelopeSimple", desc: "Fake bank / govt links stealing credentials." },
  { key: "loan_app_harassment", label: "Loan App Harassment", icon: "PhoneCall", desc: "Illegal apps abusing you and contacts for repayment." },
  { key: "email_hacking", label: "Email Hacking", icon: "At", desc: "Loss of access to email or corporate credentials." },
  { key: "online_gaming_fraud", label: "Online Gaming Fraud", icon: "GameController", desc: "Betting apps, rigged rummy / fantasy scams." },
  { key: "cyber_bullying", label: "Cyber Bullying", icon: "ChatCircleText", desc: "Harassment, doxxing, hateful campaigns online." },
];

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh",
  "Puducherry","Chandigarh","Andaman and Nicobar Islands","Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
];

export const LANGUAGES = ["English","Hindi","Bengali","Marathi","Tamil","Telugu","Kannada","Malayalam","Gujarati","Punjabi","Odia","Assamese","Urdu"];
