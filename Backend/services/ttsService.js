const { TextToSpeechClient } = require('@google-cloud/text-to-speech');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class TTSService {
    constructor() {
        // Google Cloud Text-to-Speech configuration
        // Explicitly provide the credentials to ensure they are loaded correctly.
        this.ttsClient = new TextToSpeechClient({
            keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
            projectId: process.env.GOOGLE_PROJECT_ID, // Add your Project ID to the .env file
        });

        // Directory for saving audio files
        this.audioDir = path.join(__dirname, '..', 'audio');
        this.ensureAudioDirectory();
        
        // Supported languages for TTS (Google TTS compatible codes)
        this.supportedLanguages = {
            'en': 'English',
            'hi': 'Hindi',
            'es': 'Spanish', 
            'fr': 'French',
            'de': 'German',
            'it': 'Italian',
            'pt': 'Portuguese',
            'ru': 'Russian',
            'ja': 'Japanese',
            'ko': 'Korean',
            'zh': 'Chinese (Mandarin)',
            'ar': 'Arabic',
            'bn': 'Bengali',
            'ta': 'Tamil',
            'te': 'Telugu',
            'mr': 'Marathi',
            'gu': 'Gujarati',
            'kn': 'Kannada',
            'ml': 'Malayalam',
            'pa': 'Punjabi',
            'ur': 'Urdu'
        };

        // Google Cloud TTS voice mapping. You can choose different voices from the Google documentation.
        // I have selected a professional male voice for English.
        this.voiceMap = {
            'en': 'en-US-Standard-D', // Male voice (clear, professional)
            'hi': 'hi-IN-Standard-D',   // Male voice
            'es': 'es-ES-Standard-D',  // Male voice
            'fr': 'fr-FR-Standard-D',    // Male voice
            'de': 'de-DE-Standard-D',   // Male voice
            // Add other language-voice mappings here as needed
        };
    }

    async ensureAudioDirectory() {
        try {
            await fs.access(this.audioDir);
        } catch (error) {
            await fs.mkdir(this.audioDir, { recursive: true });
        }
    }

    async generateSpeech(text, language = 'en') {
        try {
            // Validate language
            if (!this.supportedLanguages[language]) {
                throw new Error(`Unsupported language: ${language}. Supported languages: ${Object.keys(this.supportedLanguages).join(', ')}`);
            }

            const audioId = uuidv4();
            const fileName = `speech-${language}-${audioId}.mp3`;
            const filePath = path.join(this.audioDir, fileName);
            
            // Construct the synthesis request
            const request = {
                input: { text: text },
                voice: {
                    languageCode: language,
                    name: this.voiceMap[language] || 'en-US-Standard-D', // Default to English male voice
                },
                audioConfig: {
                    audioEncoding: 'MP3',
                },
            };
            
            // Performs the text-to-speech request
            const [response] = await this.ttsClient.synthesizeSpeech(request);
            
            // Write the binary audio content to a local file
            await fs.writeFile(filePath, response.audioContent, 'binary');
            
            console.log(`Audio generated in ${this.supportedLanguages[language]} (Voice: ${request.voice.name}): ${fileName}`);
            return {
                audioId: audioId,
                fileName: fileName,
                filePath: filePath,
                url: `/api/ppt/audio/${audioId}`,
                text: text,
                language: language,
                languageName: this.supportedLanguages[language],
            };
        } catch (error) {
            console.error('TTS service error:', error);
            throw new Error(`Text-to-speech conversion failed: ${error.message}`);
        }
    }

    async generateSpeechForSlides(slideSummaries, language = 'en') {
        try {
            // Validate language
            if (!this.supportedLanguages[language]) {
                throw new Error(`Unsupported language: ${language}. Supported languages: ${Object.keys(this.supportedLanguages).join(', ')}`);
            }

            const audioFiles = [];
            
            for (const slide of slideSummaries) {
                console.log(`Generating audio for slide ${slide.slideNumber} in ${this.supportedLanguages[language]}...`);
                
                const speechText = slide.executiveSummary;
                const audioResult = await this.generateSpeech(speechText, language);
                
                audioFiles.push({
                    slideNumber: slide.slideNumber,
                    title: slide.title,
                    summary: slide.executiveSummary,
                    audio: audioResult
                });
                
                // Small delay between generations
                await this.delay(300);
            }
            
            return audioFiles;
        } catch (error) {
            console.error('Batch TTS generation error:', error);
            throw new Error(`Failed to generate audio files: ${error.message}`);
        }
    }

    async getAudioFile(audioId) {
        try {
            // Try different language prefixes since we now include language in filename
            const files = await fs.readdir(this.audioDir);
            const matchingFile = files.find(file => file.includes(audioId) && file.endsWith('.mp3'));
            
            if (!matchingFile) {
                throw new Error('Audio file not found');
            }
            
            const filePath = path.join(this.audioDir, matchingFile);
            
            return {
                filePath: filePath,
                fileName: matchingFile
            };
        } catch (error) {
            throw new Error('Audio file not found');
        }
    }

    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    isLanguageSupported(language) {
        return this.supportedLanguages.hasOwnProperty(language);
    }

    async deleteAudioFile(audioId) {
        try {
            // Find the actual file with language prefix
            const files = await fs.readdir(this.audioDir);
            const matchingFile = files.find(file => file.includes(audioId) && file.endsWith('.mp3'));
            
            if (!matchingFile) {
                return false;
            }
            
            const filePath = path.join(this.audioDir, matchingFile);
            await fs.unlink(filePath);
            console.log(`Audio file deleted: ${matchingFile}`);
            return true;
        } catch (error) {
            console.error('Audio deletion error:', error);
            return false;
        }
    }

    async cleanupOldAudioFiles(maxAgeHours = 24) {
        try {
            const files = await fs.readdir(this.audioDir);
            const now = Date.now();
            const maxAge = maxAgeHours * 60 * 60 * 1000; // Convert to milliseconds
            
            for (const file of files) {
                if (file.startsWith('speech-') && file.endsWith('.mp3')) {
                    const filePath = path.join(this.audioDir, file);
                    const stats = await fs.stat(filePath);
                    
                    if (now - stats.mtime.getTime() > maxAge) {
                        await fs.unlink(filePath);
                        console.log(`Cleaned up old audio file: ${file}`);
                    }
                }
            }
        } catch (error) {
            console.error('Audio cleanup error:', error);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = new TTSService();
