"""Seed initial data: lawyer directory + admin user."""
from models import Lawyer, User

SEED_LAWYERS = [
    Lawyer(
        name="Adv. Rajeev Sharma",
        photo_url="https://images.unsplash.com/photo-1655048424687-29c152741a90?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="D/1234/2010",
        specializations=["Cyber Crime", "Banking Fraud", "UPI Fraud"],
        languages=["English", "Hindi"],
        state="Delhi",
        city="New Delhi",
        experience_years=14,
        rating=4.8,
        review_count=127,
        consultation_fee=1500,
        bio="Practicing at Delhi High Court with 14+ years of experience in cyber crime and banking fraud litigation. Specialised in recovery of funds and Section 66 IT Act cases.",
    ),
    Lawyer(
        name="Adv. Priya Menon",
        photo_url="https://images.unsplash.com/photo-1742981365880-698cfb84492d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHw0fHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="M/8891/2013",
        specializations=["Sextortion", "Cyber Bullying", "Women Safety"],
        languages=["English", "Hindi", "Malayalam"],
        state="Maharashtra",
        city="Mumbai",
        experience_years=11,
        rating=4.9,
        review_count=203,
        consultation_fee=2000,
        bio="Bombay High Court advocate specialising in cases involving women's cyber safety, online harassment, and sextortion. Empanelled with several NGOs.",
    ),
    Lawyer(
        name="Adv. Kartik Iyer",
        photo_url="https://images.unsplash.com/photo-1655048424687-29c152741a90?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="KA/5522/2008",
        specializations=["Crypto Fraud", "Investment Scam", "Corporate Fraud"],
        languages=["English", "Kannada", "Tamil"],
        state="Karnataka",
        city="Bengaluru",
        experience_years=16,
        rating=4.7,
        review_count=88,
        consultation_fee=2500,
        bio="Karnataka High Court advocate with focused practice on cryptocurrency and Ponzi scheme cases. Regularly quoted in national tech media.",
    ),
    Lawyer(
        name="Adv. Neha Gupta",
        photo_url="https://images.unsplash.com/photo-1742981365880-698cfb84492d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHw0fHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="UP/9911/2015",
        specializations=["Loan App Harassment", "Identity Theft", "Phishing"],
        languages=["Hindi", "English"],
        state="Uttar Pradesh",
        city="Lucknow",
        experience_years=9,
        rating=4.6,
        review_count=64,
        consultation_fee=999,
        bio="Allahabad High Court advocate focused on loan-app harassment, identity theft cases and consumer protection tribunals.",
    ),
    Lawyer(
        name="Adv. Arjun Reddy",
        photo_url="https://images.unsplash.com/photo-1655048424687-29c152741a90?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="TS/3421/2012",
        specializations=["Digital Arrest Scam", "Blackmail", "Online Gaming Fraud"],
        languages=["English", "Telugu", "Hindi"],
        state="Telangana",
        city="Hyderabad",
        experience_years=12,
        rating=4.7,
        review_count=95,
        consultation_fee=1800,
        bio="Telangana High Court advocate with a special interest in emerging scams like digital arrest and betting-app fraud.",
    ),
    Lawyer(
        name="Adv. Sana Qureshi",
        photo_url="https://images.unsplash.com/photo-1742981365880-698cfb84492d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHw0fHxpbmRpYW4lMjBwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGxhd3llcnxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85",
        bar_council_no="WB/7712/2016",
        specializations=["Social Media Fraud", "Email Hacking", "Cyber Bullying"],
        languages=["English", "Hindi", "Bengali"],
        state="West Bengal",
        city="Kolkata",
        experience_years=8,
        rating=4.8,
        review_count=71,
        consultation_fee=1200,
        bio="Calcutta High Court advocate handling social media impersonation, email hacking and cyber-stalking cases.",
    ),
]


SEED_ADMIN = User(
    id="admin-seed-001",
    phone="9999900001",
    name="Platform Admin",
    email="admin@cyberlegalaid.in",
    role="admin",
)


async def seed_all(db):
    # Lawyers
    if await db.lawyers.count_documents({}) == 0:
        docs = [l.model_dump() for l in SEED_LAWYERS]
        await db.lawyers.insert_many(docs)
    # Admin user (idempotent)
    await db.users.update_one(
        {"phone": SEED_ADMIN.phone},
        {"$setOnInsert": SEED_ADMIN.model_dump()},
        upsert=True,
    )
