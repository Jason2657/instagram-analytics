# Instagram Analytics Dashboard

## Project Overview
A scrappy but functional Instagram analytics web app that allows users to upload CSV data and visualize engagement metrics.

## Tech Stack
- **Frontend**: Vite + React (JavaScript) + Recharts + basic CSS
- **Backend**: Node + Express + Multer + PapaParse

## CSV Data Columns
`post_id`, `upload_date`, `media_type`, `likes`, `comments`, `shares`, `saves`, `reach`, `impressions`, `caption_length`, `hashtags_count`, `followers_gained`, `traffic_source`, `engagement_rate`, `content_category`

## Project Structure
```
/instagram-analytics
  /client          # Vite React app (port 5173)
    /src
      App.jsx      # Main component
      App.css      # Minimal styles
      main.jsx     # Entry point
    index.html
    package.json
    vite.config.js
  /server          # Express API (port 3001)
    index.js       # Entire backend
    package.json
  claude.md        # This file
```

## Run Commands
```bash
# Server
cd server && npm install && node index.js

# Client (separate terminal)
cd client && npm install && npm run dev
```

## API Endpoints
- `POST /api/upload` - Accepts CSV file, returns parsed JSON

## Build Progress
- [x] Step 1: Project Setup
- [x] Step 2: Backend API
- [x] Step 3: Frontend - File Upload
- [x] Step 4: Summary Cards
- [x] Step 5: Line Chart - Engagement Over Time
- [ ] Step 6: Horizontal Bar Chart - Top 10 Posts
- [ ] Step 7: Post Detail Panel
- [ ] Step 8: Basic Styling

## Key Design Decisions
- All data processing happens on frontend after upload
- No database - data kept in memory
- Minimal error handling (try/catch only)
- No TypeScript for speed
- Inline styles or minimal CSS (no Tailwind)
