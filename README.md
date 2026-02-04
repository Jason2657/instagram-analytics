# Instagram Analytics Dashboard

A lightweight, functional Instagram analytics web app that allows users to upload CSV data and visualize engagement metrics through interactive charts and summary statistics.

![Dashboard Screenshot](Screenshot%202026-02-04%20at%2018.54.24.png)

## Task Description

Build a scrappy but functional Instagram analytics dashboard in minimal time. The app accepts CSV exports of Instagram post data and helps brands answer two key questions:

1. **"Did it work?"** - Summary stats and engagement trends over time
2. **"What drove results?"** - Breakdown by media type, content category, and sortable top posts

Key deliverables:
- Summary statistics at a glance
- Auto-generated insights highlighting best performers
- Time-series visualization of engagement trends
- Performance breakdown by content format and topic
- Interactive, sortable posts table with detailed metrics

## Tech Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | Vite + React (JavaScript) | Fast dev server, simple setup, no TypeScript overhead |
| Charts | Recharts | React-native charting, minimal config required |
| Styling | Plain CSS | No Tailwind setup time, sufficient for MVP |
| Backend | Node + Express | Minimal API layer for file handling |
| File Upload | Multer | Industry standard for multipart form handling |
| CSV Parsing | PapaParse | Robust CSV parsing with type inference |

## Features

### Implemented (Steps 1-8)

1. **File Upload** - Select CSV files and upload with one click
2. **Summary Cards** - 5 key metrics displayed prominently:
   - Total Posts
   - Total Reach
   - Total Engagement (likes + comments)
   - Average Engagement Rate
   - Total Followers Gained
3. **Key Insights Banner** - Auto-generated insights answering "What drove results?":
   - Best performing media type with avg engagement
   - Top content category with avg engagement
4. **Engagement Over Time Chart** - Line chart showing average daily engagement rate
5. **Performance by Media Type** - Bar chart comparing avg engagement across Reels, Images, Carousels
6. **Performance by Content Category** - Horizontal bar chart showing top 8 content topics
7. **Sortable Top Posts Table** - Interactive table with sorting options:
   - Sort by Total Engagement
   - Sort by Reach
   - Sort by Engagement Rate
   - Sort by Followers Gained
8. **Post Detail Panel** - Click any row to see full post metrics with styled detail cards

## Design Decisions

### Architecture
- **Single-page app**: No routing needed for this use case
- **Dumb backend**: Server only handles file upload and CSV parsing; all data processing happens client-side
- **No database**: Data lives in React state; users re-upload each session
- **Minimal components**: Everything in App.jsx to reduce complexity

### Data Processing
- **Client-side aggregation**: Summary stats and chart data computed on render
- **Date grouping**: Time series groups by date (strips time component)
- **Engagement calculation**: Total engagement = likes + comments + shares + saves
- **Media type aggregation**: Groups posts by type, calculates average engagement per type
- **Category aggregation**: Groups posts by content_category, shows top 8 by avg engagement
- **Dynamic sorting**: Posts can be re-sorted by engagement, reach, rate, or followers

### Performance Trade-offs
- **30K rows handled**: Tested with large datasets; slight delay acceptable
- **No pagination**: All data loaded at once for simplicity
- **No memoization**: Re-computation on each render is fast enough

### UX Decisions
- **Actionable insights first**: Key insights banner immediately answers "What worked?"
- **Number formatting**: Large numbers displayed as K/M (e.g., 1.2M)
- **Sortable data**: Users can re-rank posts by different metrics to explore data
- **Click-to-detail**: Table rows are interactive; click reveals full metrics
- **Color-coded badges**: Media types have distinct colors (Reel=pink, Image=blue, Carousel=orange)
- **Side-by-side charts**: Media type and category charts displayed together for comparison
- **Selected state**: Clicked rows highlight to show current selection

## Project Structure

```
/instagram-analytics
├── /client                 # Vite React app (port 5173)
│   ├── /src
│   │   ├── App.jsx        # Main component (all UI logic)
│   │   ├── App.css        # Styles
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── /server                 # Express API (port 3001)
│   ├── index.js           # Entire backend
│   └── package.json
├── CLAUDE.md              # Build instructions
└── README.md              # This file
```

## CSV Data Format

Expected columns:
```
post_id, upload_date, media_type, likes, comments, shares, saves,
reach, impressions, caption_length, hashtags_count, followers_gained,
traffic_source, engagement_rate, content_category
```

Sample row:
```
IG0000001,2024-11-30 9:25:23,Reel,31627,7559,4530,6393,615036,1007750,1340,3,899,Home Feed,4.97,Technology
```

## Running the App

### Prerequisites
- Node.js 18+
- npm

### Installation & Start

```bash
# Terminal 1: Start backend
cd server
npm install
node index.js
# Server runs on http://localhost:3001

# Terminal 2: Start frontend
cd client
npm install
npm run dev
# App runs on http://localhost:5173
```

### Usage
1. Open http://localhost:5173 in your browser
2. Click "Choose File" and select your Instagram CSV export
3. Click "Upload CSV"
4. View summary cards and key insights
5. Explore performance by media type and content category charts
6. Use the dropdown to sort top posts by different metrics
7. Click any row in the posts table to see full details

## API Endpoints

### POST /api/upload

Accepts multipart form data with a CSV file.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `file` (CSV file)

**Response:**
```json
{
  "data": [
    {
      "post_id": "IG0000001",
      "upload_date": "2024-11-30 9:25:23",
      "media_type": "Reel",
      "likes": 31627,
      "comments": 7559,
      ...
    }
  ]
}
```

## Known Limitations

- No data persistence (refresh = data gone)
- No authentication
- No error handling UI (errors logged to console)
- Charts may be slow with 50K+ rows
- Single file upload only

## Future Improvements (Not in Scope)

- Data export functionality
- Date range filtering
- Comparison between time periods
- Persistent storage option
- Traffic source analysis
