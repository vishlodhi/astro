# Mini Astrology Report Generator (MERN Stack)

A full-stack MERN (**MongoDB, Express, React, Node.js**) web application with **separate `frontend/` and `backend/` folders** that lets users register, log in, submit birth details, and generate structured astrology birth reports using **FreeAstrologyAPI**.

---

## Project Structure

```text
Web Application/
├── backend/                 # Express + MongoDB REST API
│   ├── config/db.js         # Mongoose connection
│   ├── controllers/         # Auth & report request handlers
│   ├── middleware/          # JWT authentication middleware
│   ├── models/              # User & Report Mongoose schemas
│   ├── routes/              # /api/auth and /api/reports routes
│   ├── utils/               # FreeAstrologyAPI integration & geocoding
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/                # React + Vite SPA
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute, BirthDetailsForm, ReportDisplay
│   │   ├── context/         # AuthContext (JWT session state)
│   │   ├── pages/           # LoginPage, RegisterPage, DashboardPage
│   │   ├── services/        # Axios API client
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router DOM, Axios, Modular CSS
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Axios, CORS, dotenv
- **Database:** MongoDB (local MongoDB or MongoDB Atlas)
- **External API:** [FreeAstrologyAPI](https://freeastrologyapi.com/) (`POST /geo-details` & `POST /planets`)

---

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)
- Free API key from [https://freeastrologyapi.com/](https://freeastrologyapi.com/)

### 2. Setup Backend
```bash
cd backend
npm install
```
Edit `backend/.env` (created from `.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mini_astrology_app
JWT_SECRET=your_secret_key
FREE_ASTROLOGY_API_KEY=your_freeastrologyapi_key
CLIENT_URL=http://localhost:5173
```
Start the backend server:
```bash
npm run dev
```

### 3. Setup Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## How Astrology API Integration Works

1. **Authentication:** Users register (`POST /api/auth/register`) or log in (`POST /api/auth/login`) and receive a JWT token. All `/api/reports/*` endpoints verify this token via `protect` middleware.
2. **Location Resolution:** The backend converts `placeOfBirth` into `latitude`, `longitude`, and `timezone` using FreeAstrologyAPI `POST https://json.freeastrologyapi.com/geo-details` (with fallback to OpenStreetMap Nominatim and a built-in city list, plus optional manual override).
3. **Planetary Calculation:** The backend sends a `POST` request to `https://json.freeastrologyapi.com/planets` with:
   - Header: `x-api-key: <FREE_ASTROLOGY_API_KEY>`
   - Body: `{ year, month, date, hours, minutes, seconds, latitude, longitude, timezone }`
4. **Error Handling & Normalization:** Invalid API keys, rate limits, network failures, or malformed responses return structured errors along with the demonstrated API request payload. Users can also test the UI in **Sample Preview Mode** if an API key is not yet configured.
5. **Report Persistence & Display:** Reports are stored in MongoDB linked to the authenticated user and rendered with Ascendant, Sun Sign, Moon Sign, Nakshatra highlights, insights, and a planetary positions table.
