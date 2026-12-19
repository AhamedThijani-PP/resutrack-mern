# 1. Project Name & Description

**ResuTrack AI** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to solve a common problem for job seekers: tracking dozens of applications across spreadsheets while manually guessing whether a resume matches a specific job description (JD).

ResuTrack AI combines a **Kanban-style job application tracker** with an **automated ATS (Applicant Tracking System) resume reviewer** that parses uploaded PDF resumes, compares them against the saved job description, calculates a match score, and highlights matched keywords, missing keywords, and actionable improvements.

---

# 2. Features & Functionality

- **Kanban Job Application Tracker:** Organize applications across 5 stages — `Wishlist`, `Applied`, `Interview`, `Offer`, and `Rejected` — with instant status updates persisted in MongoDB.
- **Search & Filtering:** Quickly filter applications by company name or role title.
- **Secure PDF Resume Upload:** Upload PDF resumes directly inside any application card using `multer` memory storage with strict validation (PDF-only MIME filter, 5 MB file size limit).
- **PDF Text Extraction & ATS Scoring:** Extracts resume text with `pdf-parse` and evaluates keyword alignment against the job description using a deterministic keyword matcher (`local-keyword-matcher`), returning:
  - Overall ATS **Match Score (0–100%)**
  - **Matched Keywords**
  - **Missing Keywords**
  - **Actionable Suggestions** (missing terms, impact metrics check, content length check)
  - Human-readable **Summary**
- **Centralized Error Handling:** Clean, structured JSON error responses for invalid MongoDB ObjectIds (`CastError` → `400`), missing/invalid fields (`ValidationError` → `400`), invalid or oversized uploads (`MulterError` → `400`), and scanned/empty PDFs (`422`).
- **Zero-Friction Local Database Fallback:** Automatically falls back to `mongodb-memory-server` if a local MongoDB instance isn't running, making evaluation and testing seamless.
- **Automated API Testing:** Integration test suite using Jest and Supertest covering health checks, CRUD operations, validation errors, and invalid ObjectId handling.

---

# 3. Technologies Used

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Axios, Lucide React, Custom CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose, `mongodb-memory-server` (fallback & tests) |
| **File Processing** | Multer (`memoryStorage`), `pdf-parse` |
| **Testing** | Jest, Supertest |
| **AI Dev Tool** | Code0 (`frigga.code0`) VS Code Extension |

---

# 4. Application Architecture

The project follows a clean separation of concerns between `server/` (REST API + MongoDB + ATS engine) and `client/` (React SPA + Vite dev proxy).

```text
resutrack-mern/
├── server/
│   ├── config/
│   │   └── db.js                      # MongoDB connection (+ in-memory fallback)
│   ├── controllers/
│   │   ├── applicationController.js   # CRUD & search/filter handlers
│   │   └── resumeController.js        # PDF parsing & ATS analysis handler
│   ├── middleware/
│   │   ├── errorHandler.js            # CastError, ValidationError, MulterError
│   │   └── upload.js                  # Multer memoryStorage (PDF only, 5MB limit)
│   ├── models/
│   │   └── Application.js             # Mongoose schema + embedded atsAnalysis
│   ├── routes/
│   │   └── applicationRoutes.js       # /api/applications routes
│   ├── tests/
│   │   └── api.test.js                # Jest + Supertest integration tests
│   ├── utils/
│   │   └── atsScorer.js               # Deterministic ATS keyword scorer
│   ├── app.js                         # Express app configuration
│   └── server.js                      # Server entrypoint
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationModal.jsx   # Create new job application modal
│   │   │   └── AtsReviewPanel.jsx     # PDF upload & ATS score report UI
│   │   ├── services/
│   │   │   └── api.js                 # Axios API client
│   │   ├── App.jsx                    # Main Kanban board & search bar
│   │   ├── index.css                  # Responsive dark-mode styles
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js                 # Dev server (127.0.0.1:3000) + /api proxy
└── README.md
```

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/applications` | Fetch all applications (supports `?status=` and `?search=`) |
| `POST` | `/api/applications` | Create a new job application |
| `GET` | `/api/applications/:id` | Fetch a single application with its ATS report |
| `PATCH` | `/api/applications/:id` | Update application fields or Kanban status |
| `DELETE` | `/api/applications/:id` | Delete an application |
| `POST` | `/api/applications/:id/analyze` | Upload PDF (`multipart/form-data`, key: `resume`) and save ATS analysis |

---

# 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **npm**
- **MongoDB** (optional — if local MongoDB is not running, the backend automatically starts an in-memory MongoDB server)

### 1. Clone the repository
```bash
git clone https://github.com/AhamedThijani-PP/resutrack-mern.git
cd resutrack-mern
```

### 2. Install backend dependencies
```bash
cd server
npm install
```

### 3. Configure environment variables
Create `server/.env` (or copy `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resutrack
```

### 4. Install frontend dependencies
```bash
cd ../client
npm install
```

---

# 6. Instructions to Run the Application

### Run Backend Tests
```bash
cd server
npm test
```

### Start the Backend Server
```bash
cd server
npm run dev
```
The API will start at `http://127.0.0.1:5000`.

### Start the Frontend Dev Server
Open a second terminal:
```bash
cd client
npm run dev
```
Open `http://127.0.0.1:3000` in your browser. Vite automatically proxies `/api` requests to `http://127.0.0.1:5000`.

### Known Limitations
- Uploaded PDF files are processed in memory (`multer.memoryStorage()`) and are not persisted to disk; only `resumeFileName` and the structured `atsAnalysis` report are stored in MongoDB.
- Scanned image-only PDFs cannot be parsed by `pdf-parse` (returns a `422` response prompting for a text-based PDF).
- The ATS scorer uses deterministic keyword matching rather than an external LLM API so evaluators can run it out of the box without API keys.
- When running on the in-memory MongoDB fallback, data resets when the server restarts.

---

# 7. Screenshots / Demonstration

*(Replace the placeholders below with your actual screenshots or demo link before submitting.)*

- **Kanban Board View:** `kanban-board.png`
- **Add Application Modal:** `add-application.png`
- **ATS Resume Review Report:** `ats-report.png`
- **Demo Video / GIF:** `video.mp4`

---

# 8. AI Development Experience (Using Code0)

Throughout development, I used the **Code0 VS Code Extension** (`frigga.code0`) directly inside my workspace to accelerate scaffolding, debugging, and verification while keeping full control over architecture and validation:

- **Faster boilerplate & architecture:** Code0 helped draft consistent Express controllers, Mongoose schemas, and React components aligned with the project structure.
- **Debugging & edge-case handling:** I used Code0 to trace request/response flows across the Vite `/api` proxy, Multer upload limits, and Mongoose error types.
- **Independent verification:** Every generated piece of code was reviewed line-by-line, tested manually through the UI, and verified automatically via Jest/Supertest integration tests.

---

# 9. Specific Tasks Completed with Code0

1. **Mongoose Schema & Embedded Subdocument Design (`server/models/Application.js`)**
   - **How Code0 helped:** Generated the `Application` schema with status enums, field validation, timestamps, and an embedded `atsAnalysis` subdocument (`_id: false`).
   - **What I independently verified:** Confirmed invalid statuses and missing required fields (`company`, `role`, `jobDescription`) trigger `ValidationError` and return HTTP `400`.
   - **Outcome:** Clean, validated data model storing both job tracking details and ATS analysis results in a single document.

2. **PDF Upload & Text Extraction Pipeline (`server/middleware/upload.js`, `server/controllers/resumeController.js`)**
   - **How Code0 helped:** Wired `multer.memoryStorage()` with a PDF-only `fileFilter` and 5 MB limit, connected to `pdf-parse` for text extraction.
   - **What I independently verified:** Tested uploading a valid text-based PDF, a non-PDF file (rejected with `400`), an empty/no-file request (`400`), and confirmed `resumeFileName` and `atsAnalysis` persist in MongoDB.
   - **Outcome:** Safe in-memory resume processing without leaving stray temporary files on disk.

3. **Centralized Express Error Handling (`server/middleware/errorHandler.js`)**
   - **How Code0 helped:** Consolidated error mapping for Mongoose `CastError`, `ValidationError`, and `MulterError` into a single middleware returning `{ success: false, error }`.
   - **What I independently verified:** Sent requests with malformed MongoDB ObjectIds (`not-a-valid-id`) and missing fields to verify consistent `400` responses instead of unhandled `500` stack traces.
   - **Outcome:** Predictable, debuggable API error responses across all endpoints.

4. **React Kanban Board & ATS Review Panel (`client/src/App.jsx`, `client/src/components/AtsReviewPanel.jsx`)**
   - **How Code0 helped:** Scaffolded the 5-column Kanban layout, live search bar, and modal panel rendering match score badges, matched/missing keyword chips, and improvement suggestions.
   - **What I independently verified:** Verified status changes persist after page reloads, search filtering hits `/api/applications?search=`, and upload errors render cleanly inside the modal.
   - **Outcome:** Responsive, intuitive frontend that connects smoothly to the Express API via Vite proxy.

5. **Automated API Integration Tests (`server/tests/api.test.js`)**
   - **How Code0 helped:** Generated a Jest + Supertest suite backed by `mongodb-memory-server` covering health checks, creation, validation failures, status updates, invalid IDs, and deletion.
   - **What I independently verified:** Ran `npm test` locally in `server/` and confirmed all 6 integration test cases passed cleanly.
   - **Outcome:** Repeatable, isolated test coverage that runs with a single command without needing an external database.