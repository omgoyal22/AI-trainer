const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const pptService = require('../services/pptService');
const aiSummaryService = require('../services/aiSummaryService');
const ttsService = require('../services/ttsService');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'ppt-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['.ppt', '.pptx'];
    const extname = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(extname)) {
        cb(null, true);
    } else {
        cb(new Error('Only PowerPoint files (.ppt, .pptx) are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    }
});

// Upload and extract PPT content
router.post('/upload-extract', upload.single('pptFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'No file uploaded',
                message: 'Please upload a PowerPoint file'
            });
        }

        console.log(`📁 Processing file: ${req.file.originalname}`);
        
        // Extract text content from PPT
        const extractedText = await pptService.extractTextFromPPT(req.file.path);
        
        // Clean up uploaded file
        await fs.unlink(req.file.path);
        
        res.json({
            success: true,
            filename: req.file.originalname,
            extractedText: extractedText,
            message: 'PPT content extracted successfully'
        });

    } catch (error) {
        console.error('PPT extraction error:', error);
        
        // Clean up file if it exists
        if (req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (cleanupError) {
                console.error('File cleanup error:', cleanupError);
            }
        }

        res.status(500).json({
            error: 'PPT extraction failed',
            message: error.message
        });
    }
});

// Upload PPT and generate executive summaries with audio
router.post('/upload-summarize', upload.single('pptFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: 'No file uploaded',
                message: 'Please upload a PowerPoint file'
            });
        }

        // Get language from request body (default to English)
        const language = req.body.language || 'hi';
        
        // Validate language
        if (!ttsService.isLanguageSupported(language)) {
            return res.status(400).json({
                error: 'Unsupported language',
                message: `Language '${language}' is not supported. Supported languages: ${Object.keys(ttsService.getSupportedLanguages()).join(', ')}`,
                supportedLanguages: ttsService.getSupportedLanguages()
            });
        }

        console.log(`📁 Processing file for summaries: ${req.file.originalname} (Language: ${ttsService.getSupportedLanguages()[language]})`);
        
        // Extract slides individually
        const slides = await pptService.extractSlidesIndividually(req.file.path);
        
        // Generate executive summaries for each slide
        console.log('🤖 Generating AI summaries...');
        const slideSummaries = await aiSummaryService.generateSummariesForAllSlides(slides);
        
        // Generate audio for each summary in selected language
        console.log(`🔊 Generating audio files in ${ttsService.getSupportedLanguages()[language]}...`);
        const audioFiles = await ttsService.generateSpeechForSlides(slideSummaries, language);
        
        // Clean up uploaded file
        await fs.unlink(req.file.path);
        
        res.json({
            success: true,
            filename: req.file.originalname,
            totalSlides: slides.length,
            language: language,
            languageName: ttsService.getSupportedLanguages()[language],
            slides: audioFiles,
            message: `PPT processed successfully with executive summaries and audio in ${ttsService.getSupportedLanguages()[language]}`
        });

    } catch (error) {
        console.error('PPT summarization error:', error);
        
        // Clean up file if it exists
        if (req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (cleanupError) {
                console.error('File cleanup error:', cleanupError);
            }
        }

        res.status(500).json({
            error: 'PPT summarization failed',
            message: error.message
        });
    }
});

// Generate executive summary for specific text
router.post('/generate-summary', async (req, res) => {
    try {
        const { text, title } = req.body;
        
        if (!text) {
            return res.status(400).json({
                error: 'No text provided',
                message: 'Please provide text to summarize'
            });
        }

        console.log('🤖 Generating executive summary...');
        const summary = await aiSummaryService.generateExecutiveSummary(text, title);
        
        res.json({
            success: true,
            originalText: text,
            title: title || 'Untitled',
            executiveSummary: summary,
            message: 'Executive summary generated successfully'
        });

    } catch (error) {
        console.error('Summary generation error:', error);
        res.status(500).json({
            error: 'Summary generation failed',
            message: error.message
        });
    }
});

// Generate speech for text
router.post('/generate-speech', async (req, res) => {
    try {
        const { text, language = 'en' } = req.body;
        
        if (!text) {
            return res.status(400).json({
                error: 'No text provided',
                message: 'Please provide text to convert to speech'
            });
        }

        // Validate language
        if (!ttsService.isLanguageSupported(language)) {
            return res.status(400).json({
                error: 'Unsupported language',
                message: `Language '${language}' is not supported. Supported languages: ${Object.keys(ttsService.getSupportedLanguages()).join(', ')}`,
                supportedLanguages: ttsService.getSupportedLanguages()
            });
        }

        console.log(`🔊 Generating speech audio in ${ttsService.getSupportedLanguages()[language]}...`);
        const audioResult = await ttsService.generateSpeech(text, language);
        
        res.json({
            success: true,
            text: text,
            language: language,
            languageName: ttsService.getSupportedLanguages()[language],
            audio: audioResult,
            message: `Speech generated successfully in ${ttsService.getSupportedLanguages()[language]}`
        });

    } catch (error) {
        console.error('Speech generation error:', error);
        res.status(500).json({
            error: 'Speech generation failed',
            message: error.message
        });
    }
});

// Serve audio files
router.get('/audio/:audioId', async (req, res) => {
    try {
        const { audioId } = req.params;
        
        const audioFile = await ttsService.getAudioFile(audioId);
        
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Disposition', `inline; filename="${audioFile.fileName}"`);
        
        const audioStream = require('fs').createReadStream(audioFile.filePath);
        audioStream.pipe(res);
        
    } catch (error) {
        console.error('Audio serving error:', error);
        res.status(404).json({
            error: 'Audio file not found',
            message: error.message
        });
    }
});

// Translate text to target language (for slide summaries)
router.post('/translate-text', async (req, res) => {
    try {
        const { text, targetLanguage = 'hi' } = req.body;

        if (!text) {
            return res.status(400).json({
                error: 'No text provided',
                message: 'Please provide text to translate'
            });
        }

        if (!ttsService.isLanguageSupported(targetLanguage)) {
            return res.status(400).json({
                error: 'Unsupported language',
                message: `Language '${targetLanguage}' is not supported. Supported languages: ${Object.keys(ttsService.getSupportedLanguages()).join(', ')}`,
                supportedLanguages: ttsService.getSupportedLanguages()
            });
        }

        const translated = await aiSummaryService.translateText(text, targetLanguage);

        res.json({
            success: true,
            original: text,
            translated,
            language: targetLanguage,
            languageName: ttsService.getSupportedLanguages()[targetLanguage]
        });

    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({
            error: 'Translation failed',
            message: error.message
        });
    }
});

// Delete audio file
router.delete('/audio/:audioId', async (req, res) => {
    try {
        const { audioId } = req.params;
        
        const deleted = await ttsService.deleteAudioFile(audioId);
        
        if (deleted) {
            res.json({
                success: true,
                message: 'Audio file deleted successfully'
            });
        } else {
            res.status(404).json({
                error: 'Audio file not found or could not be deleted'
            });
        }
        
    } catch (error) {
        console.error('Audio deletion error:', error);
        res.status(500).json({
            error: 'Audio deletion failed',
            message: error.message
        });
    }
});

// Get supported languages
router.get('/languages', (req, res) => {
    res.json({
        success: true,
        supportedLanguages: ttsService.getSupportedLanguages(),
        defaultLanguage: 'en',
        message: 'List of supported languages for text-to-speech'
    });
});

// Health check for PPT services
router.get('/health', (req, res) => {
    res.json({
        status: 'PPT services are running',
        services: {
            pptExtraction: 'active',
            aiSummary: 'active',
            textToSpeech: 'active',
            multilingualSupport: 'active'
        },
        supportedLanguages: Object.keys(ttsService.getSupportedLanguages()).length,
        timestamp: new Date().toISOString()
    });
});

module.exports = router;