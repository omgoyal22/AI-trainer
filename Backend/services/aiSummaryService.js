const { GoogleGenerativeAI } = require('@google/generative-ai');

class AISummaryService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.modelCandidates = this.buildModelCandidates();
    this.currentModelName = "gemini-2.0-flash"; // ✅ Only use this
    this.model = this.genAI.getGenerativeModel({ model: this.currentModelName });
    console.log(`Gemini model in use: ${this.currentModelName}`);
}

 buildModelCandidates() {
    const fromEnv = (process.env.GEMINI_MODEL || '').trim().replace(/^models\//, '');
    const defaults = [
        'gemini-1.5-flash-latest',   // ✅ Fast, cheap, works everywhere
        'gemini-1.5-pro-latest'      // ✅ More powerful, also widely available
    ];
    const list = fromEnv ? [fromEnv, ...defaults] : defaults;
    return Array.from(new Set(list));
}

    switchModel(nextName) {
        this.currentModelName = nextName;
        this.model = this.genAI.getGenerativeModel({ model: this.currentModelName });
        console.log(`Switched Gemini model to: ${this.currentModelName}`);
    }

    async generateExecutiveSummary(slideContent, slideTitle = '') {
        try {
            const prompt = `
            Create an easy-to-understand executive summary for this PowerPoint slide.
            
            Do NOT repeat any ideas, facts, numbers, or phrases. Every sentence must add new information.
            
            What to include and how:
            - Start with the 3–6 MAJOR takeaways first (the most important points).
            - Then add the most relevant supporting details (data, examples, steps, outcomes).
            - Use simple, everyday language and short, clear sentences. Avoid jargon; if needed, explain it.
            - Organize information from most important to least important.
            - If the slide repeats itself, merge duplicates into one clear statement.
            - Length target: 120–220 words. It’s okay to be longer if needed to cover all key points without repeating.
            - Vary your wording throughout; never reuse the same phrase.
            
            Slide Title: ${slideTitle}
            Slide Content: ${slideContent}
            
            Output rules:
            - Provide only the summary text (no headings, labels, or lists).
            - Make it flow like a natural explanation that’s easy to read aloud.
            `;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            let summary = response.text().trim();

            // Post-process to remove obvious repetitions
            summary = this.removeRepetitions(summary);

            return summary;
        } catch (error) {
            console.error('AI Summary generation error:', error);
            // Fallback summary if AI fails
            return this.generateFallbackSummary(slideContent, slideTitle);
        }
    }

    async translateText(text, targetLanguageCode) {
        const languageName = this.getLanguageName(targetLanguageCode);
        const prompt = `You are a precise translator.\nTranslate the following text into ${languageName} (${targetLanguageCode}).\n- Keep the meaning, tone, and important terminology.\n- Use natural, simple, and easy-to-understand language.\n- Do not add extra commentary.\n- Output only the translated text with no headings or labels.\n\nText:\n${text}`;

        let lastError;
        for (let i = 0; i < this.modelCandidates.length; i++) {
            if (i > 0) this.switchModel(this.modelCandidates[i]);
            try {
                const result = await this.model.generateContent(prompt);
                const response = await result.response;
                return response.text().trim();
            } catch (error) {
                lastError = error;
                const msg = String(error?.message || '');
                const is404 = msg.includes('404 Not Found') || msg.toLowerCase().includes('not found');
                if (!is404) break; // only rotate on 404s
            }
        }
        console.error('AI Translation error:', lastError);
        throw new Error(`Translation failed: ${lastError?.message || 'Unknown error'}`);
    }

    getLanguageName(code) {
        const map = {
            en: 'English',
            hi: 'Hindi'
        };
        return map[code] || code;
    }

    removeRepetitions(text) {
        // Split into sentences
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const uniqueSentences = [];
        const seenContent = new Set();

        for (let sentence of sentences) {
            const cleanSentence = sentence.trim().toLowerCase();
            
            // Check if this sentence content is already covered
            let isDuplicate = false;
            for (let seen of seenContent) {
                // Check for high similarity (more than 70% common words)
                const similarity = this.calculateSimilarity(cleanSentence, seen);
                if (similarity > 0.7) {
                    isDuplicate = true;
                    break;
                }
            }
            
            if (!isDuplicate && sentence.trim().length > 10) {
                uniqueSentences.push(sentence.trim());
                seenContent.add(cleanSentence);
            }
        }

        return uniqueSentences.join('. ') + (uniqueSentences.length > 0 ? '.' : '');
    }

    calculateSimilarity(str1, str2) {
        const normalize = (s) => s
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => w && w.length > 2 && !this.stopwords.has(w));
        const words1 = normalize(str1);
        const words2 = normalize(str2);
        if (words1.length === 0 || words2.length === 0) return 0;
        const set2 = new Set(words2);
        const common = words1.filter(w => set2.has(w)).length;
        return common / Math.max(words1.length, words2.length);
    }

    get stopwords() {
        // Common English stopwords to reduce false positives in similarity
        if (!this._stopwords) {
            this._stopwords = new Set([
                'the','and','for','that','with','this','from','are','was','were','will','would','can','could','should','a','an','of','to','in','on','by','at','as','it','its','is','be','or','if','but','so','not','no','than','then','we','you','they','their','our','one','two','three','more','most','some','any','all'
            ]);
        }
        return this._stopwords;
    }

    async generateSummariesForAllSlides(slides) {
        try {
            const summaries = [];
            
            for (const slide of slides) {
                console.log(`Generating summary for slide ${slide.slideNumber}...`);
                
                const summary = await this.generateExecutiveSummary(
                    slide.content, 
                    slide.title
                );
                
                summaries.push({
                    slideNumber: slide.slideNumber,
                    title: slide.title,
                    originalContent: slide.content,
                    executiveSummary: summary
                });
                
                // Add small delay to avoid rate limiting
                await this.delay(500);
            }
            
            return summaries;
        } catch (error) {
            console.error('Batch summary generation error:', error);
            throw new Error(`Failed to generate summaries: ${error.message}`);
        }
    }

    generateFallbackSummary(content, title) {
        // Improved fallback summary generation without repetition
        const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
        const uniquePoints = [];
        const seenWords = new Set();
        
        for (let sentence of sentences) {
            const words = sentence.toLowerCase().split(/\s+/);
            const newWords = words.filter(word => !seenWords.has(word) && word.length > 3);
            
            if (newWords.length > 2) { // Only include if it has substantial new content
                uniquePoints.push(sentence.trim());
                words.forEach(word => seenWords.add(word));
            }
            
            if (uniquePoints.length >= 2) break; // Limit to avoid repetition
        }
        
        if (title && title !== 'Slide Content' && !uniquePoints.some(p => p.toLowerCase().includes(title.toLowerCase()))) {
            return `${title.substring(0, 50)}. ${uniquePoints.join('. ')}.`;
        }
        
        return uniquePoints.join('. ') + '.';
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = new AISummaryService();
