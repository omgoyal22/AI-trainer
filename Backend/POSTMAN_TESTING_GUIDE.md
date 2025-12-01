# PPT Processing Backend - Postman Testing Guide

## Prerequisites
1. First, stop any existing server on port 5000
2. Install dependencies: `npm install @google/generative-ai gtts uuid`
3. Start the server: `npm run dev`
4. Server should be running on `http://localhost:5000`

## API Endpoints Overview

### Base URL: `http://localhost:5000/api/ppt`

## 1. Health Check
**GET** `/health`
- **Purpose**: Check if all services are running
- **Method**: GET
- **URL**: `http://localhost:5000/api/ppt/health`
- **Headers**: None required
- **Body**: None

**Expected Response:**
```json
{
  "status": "PPT services are running",
  "services": {
    "pptExtraction": "active",
    "aiSummary": "active",
    "textToSpeech": "active"
  },
  "timestamp": "2025-09-11T07:03:00.000Z"
}
```

## 2. Upload PPT and Generate Executive Summaries with Audio (Main Feature)
**POST** `/upload-summarize`
- **Purpose**: Upload PPT, extract slides, generate AI summaries, and create audio files in selected language
- **Method**: POST
- **URL**: `http://localhost:5000/api/ppt/upload-summarize`

### Postman Setup:
1. **Headers**: 
   - Content-Type: `multipart/form-data` (auto-set by Postman)

2. **Body**: 
   - Select "form-data"
   - Key: `pptFile` (Type: File) - Select your .pptx or .ppt file
   - Key: `language` (Type: Text) - Optional language code (default: 'en')
     - Examples: 'en' (English), 'hi' (Hindi), 'es' (Spanish), 'fr' (French)

**Expected Response:**
```json
{
  "success": true,
  "filename": "presentation.pptx",
  "totalSlides": 3,
  "language": "hi",
  "languageName": "Hindi",
  "slides": [
    {
      "slideNumber": 1,
      "title": "Introduction",
      "summary": "This slide introduces the main topic...",
      "audio": {
        "audioId": "uuid-here",
        "fileName": "speech-hi-uuid.mp3",
        "url": "/api/ppt/audio/uuid-here",
        "text": "Slide 1: Introduction. This slide introduces...",
        "language": "hi",
        "languageName": "Hindi"
      }
    }
  ],
  "message": "PPT processed successfully with executive summaries and audio in Hindi"
}
```

## 3. Generate Executive Summary for Text
**POST** `/generate-summary`
- **Purpose**: Generate AI summary for any text
- **Method**: POST
- **URL**: `http://localhost:5000/api/ppt/generate-summary`

### Postman Setup:
1. **Headers**: 
   - Content-Type: `application/json`

2. **Body** (raw JSON):
```json
{
  "text": "Your text content here that you want to summarize",
  "title": "Optional title for the content"
}
```

**Expected Response:**
```json
{
  "success": true,
  "originalText": "Your text content...",
  "title": "Optional title",
  "executiveSummary": "AI generated summary...",
  "message": "Executive summary generated successfully"
}
```

## 4. Generate Speech Audio (Multilingual)
**POST** `/generate-speech`
- **Purpose**: Convert text to speech audio in selected language
- **Method**: POST
- **URL**: `http://localhost:5000/api/ppt/generate-speech`

### Postman Setup:
1. **Headers**: 
   - Content-Type: `application/json`

2. **Body** (raw JSON):
```json
{
  "text": "Text you want to convert to speech",
  "language": "hi"
}
```

**Expected Response:**
```json
{
  "success": true,
  "text": "Text you want to convert to speech",
  "language": "hi",
  "languageName": "Hindi",
  "audio": {
    "audioId": "uuid-here",
    "fileName": "speech-hi-uuid.mp3",
    "url": "/api/ppt/audio/uuid-here",
    "language": "hi",
    "languageName": "Hindi"
  },
  "message": "Speech generated successfully in Hindi"
}
```

## 5. Play Audio File
**GET** `/audio/:audioId`
- **Purpose**: Stream/download generated audio file
- **Method**: GET
- **URL**: `http://localhost:5000/api/ppt/audio/{audioId}`

### Postman Setup:
1. Replace `{audioId}` with actual audio ID from previous responses
2. **Headers**: None required
3. **Body**: None

**Response**: Audio file stream (MP3 format)

## 6. Delete Audio File
**DELETE** `/audio/:audioId`
- **Purpose**: Delete generated audio file
- **Method**: DELETE
- **URL**: `http://localhost:5000/api/ppt/audio/{audioId}`

### Postman Setup:
1. Replace `{audioId}` with actual audio ID
2. **Headers**: None required
3. **Body**: None

**Expected Response:**
```json
{
  "success": true,
  "message": "Audio file deleted successfully"
}
```

## 7. Get Supported Languages
**GET** `/languages`
- **Purpose**: Get list of all supported languages for TTS
- **Method**: GET
- **URL**: `http://localhost:5000/api/ppt/languages`

**Expected Response:**
```json
{
  "success": true,
  "supportedLanguages": {
    "en": "English",
    "hi": "Hindi",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "ja": "Japanese",
    "ko": "Korean",
    "zh": "Chinese (Mandarin)",
    "ar": "Arabic",
    "bn": "Bengali",
    "ta": "Tamil",
    "te": "Telugu",
    "mr": "Marathi",
    "gu": "Gujarati",
    "kn": "Kannada",
    "ml": "Malayalam",
    "pa": "Punjabi",
    "ur": "Urdu"
  },
  "defaultLanguage": "en",
  "message": "List of supported languages for text-to-speech"
}
```

## 8. Legacy PPT Upload (Text Extraction Only)
**POST** `/upload-extract`
- **Purpose**: Upload PPT and extract text only (no AI summaries)
- **Method**: POST
- **URL**: `http://localhost:5000/api/ppt/upload-extract`

### Postman Setup:
Same as upload-summarize but only extracts text without AI processing.

## Testing Workflow

### Step 1: Start Server
```bash
cd C:\Users\Om Goyal\Desktop\Quiz_APP\v2\Backend
npm run dev
```

### Step 2: Test Health Check
1. Open Postman
2. Create new request: GET `http://localhost:5000/api/ppt/health`
3. Send request - should return service status

### Step 3: Test Main Feature (PPT Upload with Summaries)
1. Create new request: POST `http://localhost:5000/api/ppt/upload-summarize`
2. Go to Body tab → form-data
3. Add key `pptFile` (type: File) - Select a .pptx file from your computer
4. Add key `language` (type: Text) - Enter language code (e.g., 'hi' for Hindi, 'en' for English)
5. Send request
6. Wait for processing (may take 30-60 seconds depending on slides)

### Step 3a: Test Language Support
1. First, get supported languages: GET `http://localhost:5000/api/ppt/languages`
2. Choose a language code from the response
3. Use it in the upload-summarize request

### Step 4: Test Audio Playback
1. Copy an `audioId` from the previous response
2. Create new request: GET `http://localhost:5000/api/ppt/audio/{audioId}`
3. Send request - should stream audio file
4. You can also open this URL in browser to play audio

### Step 5: Test Individual Features
1. Test `/generate-summary` with sample text
2. Test `/generate-speech` with sample text
3. Test audio deletion with `/audio/{audioId}` DELETE

## Troubleshooting

### Port Already in Use Error
If you get "EADDRINUSE" error:
1. Find process using port 5000: `netstat -ano | findstr :5000`
2. Kill the process: `taskkill /PID {process_id} /F`
3. Or change port in `.env` file: `PORT=5001`

### Missing Dependencies
Install required packages:
```bash
npm install @google/generative-ai gtts uuid
```

### API Key Issues
Ensure your `.env` file has valid Gemini API key:
```
GEMINI_API_KEY=your_actual_api_key_here
```

## Sample Test Files
Create test PowerPoint files with:
- 2-3 slides
- Text content on each slide
- Different slide titles
- Mix of bullet points and paragraphs

## Expected Processing Time
- Small PPT (2-3 slides): 30-60 seconds
- Medium PPT (5-10 slides): 1-3 minutes
- Large PPT (10+ slides): 3-5 minutes

The processing includes:
1. PPT text extraction
2. AI summary generation for each slide
3. Text-to-speech conversion for each summary