# MedAI Analyzer - Dooper Internship Assignment

An AI-powered medical report analyzer web application built with a modern, Dooper-inspired UI and secure authentication.

## Features

- **Authentication Module**
  - Register Page (Full Name, Email, Password hashing, Input validation)
  - Login Page (JWT-based authentication)
  - Protected Routes & Logout functionality
- **Upload & Analysis**
  - Upload PDF or Image (JPG, PNG) medical reports
  - AI-powered analysis via Google Gemini 2.0 Flash
  - JSON structured data extraction (Summaries, Key Findings, Severity Level, Alerts)
- **Dashboard & Reports**
  - View past analyzed reports
  - Detailed report view with data tables and Radar Charts
  - Download functionality (export to PDF)
- **Design System**
  - Built following Dooper's UI/UX principles
  - Color palette based on Crimson red (#E40443)
  - Montserrat typography
  - Modern card layouts, hover micro-interactions, and glassmorphism

## Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS (v3)
- React Router DOM
- Axios
- Chart.js & React-Chartjs-2
- html2canvas & jsPDF

**Backend:**
- Node.js & Express
- MongoDB & Mongoose
- JSON Web Token (JWT) & bcryptjs
- Multer (File uploads)
- pdf-parse (Text extraction from PDF)
- @google/generative-ai (Gemini API integration)

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas URI or local instance
- Google Gemini API Key

### 1. Backend Setup
1. Open terminal and navigate to the \`server\` directory:
   \`\`\`bash
   cd server
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Create a \`.env\` file in the \`server\` directory (or use the one provided) and fill in your keys:
   \`\`\`env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   GEMINI_API_KEY=your_gemini_api_key
   \`\`\`
4. Start the server:
   \`\`\`bash
   npm start
   \`\`\`

### 2. Frontend Setup
1. Open a new terminal and navigate to the \`client\` directory:
   \`\`\`bash
   cd client
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the Vite development server:
   \`\`\`bash
   npm run dev
   \`\`\`

## Usage

1. Open your browser and go to \`http://localhost:5173\`
2. Click "Get Started Free" to register a new account.
3. Login with your credentials.
4. On the dashboard, click to upload a PDF or Image medical report.
5. Wait for the Gemini AI to analyze the report and extract key data.
6. Click "View" to see the extracted summary, key findings table, severity level, alerts, and health radar chart.
7. Click "Download PDF" to export the analysis.

## AI Tools Used
This project was developed with the assistance of Antigravity AI, which helped analyze the Dooper design system and scaffold the full-stack architecture efficiently.
