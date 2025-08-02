# Apify Integration Web App

A professional web application that demonstrates integration with the Apify platform, allowing users to authenticate, browse their actors, configure URLs, and execute web scraping tasks.

## Features

- **Dynamic Authentication**: Secure API key authentication with Apify
- **Actor Discovery**: Browse and select from user's available actors
- **URL Configuration**: Simple URL input for web scraping targets
- **Automated Scraping**: Extract title and H1 content from any website
- **Professional UI**: Clean, responsive interface with modern design
- **Real-time Results**: Instant feedback with detailed scraping results

## Architecture

- **Frontend**: Next.js 15 with React 18
- **Backend**: Express.js with Node.js
- **API Integration**: Apify Client SDK
- **Styling**: Custom CSS with gradient themes and responsive design

## Installation & Setup

### Prerequisites
- Node.js 18+ installed
- Apify account with API key

### Backend Setup
```bash
cd backend
npm install
npm run dev
```
Server runs on http://localhost:5000

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:3000

## Usage

1. **Authentication**: Enter your Apify API key
2. **Actor Selection**: Browse and select from your available actors
3. **URL Configuration**: Enter the website URL you want to scrape
4. **Execution**: Run the actor and view scraped title and H1 content
5. **Results**: View professional results with debug information

## Recommended Actors

The application works best with:
- **Cheerio Scraper** (apify/cheerio-scraper) - Reliable jQuery-based scraping
- **Web Scraper** (apify/web-scraper) - General purpose web scraping
- Any actor that accepts `startUrls` and `pageFunction` parameters

## Design Choices

### Technical Decisions
- **Apify Client SDK**: Uses official SDK instead of REST API for better reliability
- **URL Extraction**: Server extracts user URL from input structure for dynamic scraping
- **Simplified UI**: Hidden technical complexity while maintaining full functionality
- **Automatic Results**: No polling needed - SDK handles completion automatically

### Security Considerations
- API keys never stored in frontend
- CORS properly configured
- Input validation for URLs and required fields
- Secure communication with Apify platform

### User Experience
- Streamlined workflow (API key → actors → URL → results)
- Professional gradient design with icons
- Responsive layout for all devices
- Detailed results with debug information

## API Endpoints

- `POST /api/actors` - Fetch user's actors using Apify Client
- `POST /api/actor-schema` - Get actor details and schema
- `POST /api/run-actor` - Execute actor with user URL and return scraped data

## Project Structure

```
apifyproject/
├── backend/
│   ├── server.js          # Express server with API endpoints
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment configuration
├── frontend/
│   ├── app/
│   │   ├── page.js       # Main application component
│   │   ├── layout.js     # Root layout
│   │   └── globals.css   # Professional styling
│   ├── package.json      # Frontend dependencies
│   └── next.config.js    # Next.js configuration
└── README.md             # This file
```

## Key Features Implemented

✅ **Dynamic Actor Loading**: Fetch and display user's available actors  
✅ **URL-Based Scraping**: Users can scrape any website by entering URL  
✅ **Automated Data Extraction**: Extracts title and H1 content automatically  
✅ **Professional Results Display**: Structured results with debug information  
✅ **Responsive Design**: Works perfectly on desktop, tablet, and mobile  
✅ **Error Handling**: Comprehensive error feedback with helpful messages  

## Application Flow

The application provides:
1. **API Key Input**: Secure authentication with Apify
2. **Actor Grid**: Visual selection of available actors
3. **URL Configuration**: Simple URL input for target website
4. **Execution Feedback**: Loading states and progress indicators
5. **Results Display**: Professional cards showing scraped data with debug info

## Future Enhancements

- **Multiple URL Support**: Batch processing of multiple URLs
- **Custom Data Extraction**: User-defined fields to extract
- **Export Functionality**: Download results as CSV/JSON
- **Run History**: Save and view previous scraping sessions
- **Actor Favorites**: Bookmark frequently used actors