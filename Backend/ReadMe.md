# GenAI Credit Card Assistant 🚀  
_Product Manager – Customer Experience Assignment_

This is a working prototype of a **GenAI-powered Credit Card Assistant** designed from a **Product Manager (Customer Experience)** perspective.  

The assistant can:
- Answer **informational queries** (KYC, transactions, bills, rewards, etc.)
- Perform **real actions (mocked via APIs)** like:
  - Virtual card activation
  - Metal card tracking
  - EMI conversion
  - Bill generation & payments
  - Rewards lookup
  - Card blocking

It supports:
- ✅ Text & Voice
- ✅ Web interface (and is designed to be extended to App, WhatsApp & RCS)
- ✅ Non-hardcoded, intent + service based architecture

---

## 🌟 Key Features

- ✅ KYC & Onboarding Status
- ✅ Virtual Card Activation
- ✅ Metal Card Delivery Tracking
- ✅ Transaction History
- ✅ EMI Conversion
- ✅ Bill Generation & Payment
- ✅ Rewards & Points
- ✅ Card Blocking & Security
- ✅ Voice Input & Voice Output
- ✅ Dynamic, Non-Hardcoded System
- ✅ Channel-Agnostic Backend

---

## 🧠 High Level Architecture

The system follows a **channel-agnostic, multi-modal, service-based design**:

- Frontend (React + Vite)
- Backend Orchestrator (Node.js + Express)
- Rule-based Intent Engine (`intents.json`)
- Slot Extraction (Transaction ID, EMI tenure, card digits, etc.)
- Modular Services:
  - Card Service
  - Delivery Service
  - Transaction Service
  - EMI Service
  - Billing Service
  - Rewards Service
  - Security Service
- Central Mock Database (`mockdb.json`)

👉 Full diagram is available here:  
**`PRODUCT_LOGIC_ARCHITECTURE.md`**

---

## ⚙️ Tech Stack

### Frontend
- React + Vite
- Axios
- Web Speech API (SpeechRecognition + Text-To-Speech)

### Backend
- Node.js
- Express.js
- UUID
- Rule-based NLP (Intent + Slot extraction)
- Mock Database (JSON)

---

## ▶️ How to Run Locally

### 1️⃣ Start Backend
```bash
cd backend
npm install
node index.js

## Backend runs on:

http://localhost:4000

2️⃣ Start Frontend
cd frontend
npm install
npm run dev


## Frontend runs on:

http://localhost:5173

🧪 Sample Commands to Try
activate virtual card
track my metal card
show last 2 transactions
convert txn1002 to emi 6
generate bill
pay 1250
how many reward points do I have
block card 5678


🎙 Try using the voice button also.

📈 Future Enhancements

Real LLM/RAG based semantic intent detection
WhatsApp Business API integration
IVR voice bot
Spend analytics dashboard
Auto dispute handling
Fraud prediction using ML

🎥 Demo Video

A full walkthrough explaining:

Product thinking

Architecture

Backend logic

Live demo
is available in the submitted Loom link.

🤖 AI Co-Pilot Usage

AI tools like ChatGPT and Cursor were used for:
Code scaffolding
Architecture drafting
Regex rules
Documentation structure
All business logic and product decisions were verified and implemented manually.

✅ This project satisfies both:

Information Retrieval
Action Execution

✅ And is fully:

Interface-agnostic
Channel-agnostic
Medium-agnostic
