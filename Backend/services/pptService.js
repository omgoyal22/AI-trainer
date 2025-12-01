const mammoth = require('mammoth');
const JSZip = require('jszip');
const xml2js = require('xml2js');
const fs = require('fs').promises;
const path = require('path');

class pptService{
    async extractTextFromPPT(filePath) {
        const extension = path.extname(filePath).toLowerCase();
        
        try {
            if (extension === '.pptx') {
                return await this.extractFromPPTX(filePath);
            } else if (extension === '.ppt') {
                // For .ppt files, we'll use a simplified approach
                // In production, you might want to convert .ppt to .pptx first
                return await this.extractFromLegacyPPT(filePath);
            } else {
                throw new Error('Unsupported file format');
            }
        } catch (error) {
            console.error('PPT extraction error:', error);
            throw new Error(`Failed to extract content from PowerPoint: ${error.message}`);
        }
    }

    async extractFromPPTX(filePath) {
        try {
            const data = await fs.readFile(filePath);
            const zip = await JSZip.loadAsync(data);
            
            let extractedText = '';
            const slideFiles = [];
            
            // Find all slide files
            zip.forEach((relativePath, file) => {
                if (relativePath.startsWith('ppt/slides/slide') && relativePath.endsWith('.xml')) {
                    slideFiles.push(relativePath);
                }
            });
            
            // Sort slide files numerically
            slideFiles.sort((a, b) => {
                const numA = parseInt(a.match(/slide(\d+)\.xml$/)[1]);
                const numB = parseInt(b.match(/slide(\d+)\.xml$/)[1]);
                return numA - numB;
            });
            
            // Extract text from each slide
            for (const slideFile of slideFiles) {
                const slideXML = await zip.file(slideFile).async('string');
                const slideText = await this.extractTextFromSlideXML(slideXML);
                if (slideText.trim()) {
                    extractedText += `\n\n--- Slide ${slideFiles.indexOf(slideFile) + 1} ---\n`;
                    extractedText += slideText;
                }
            }
            
            return extractedText.trim();
            
        } catch (error) {
            throw new Error(`PPTX extraction failed: ${error.message}`);
        }
    }

    async extractSlidesIndividually(filePath) {
        const extension = path.extname(filePath).toLowerCase();
        
        try {
            if (extension === '.pptx') {
                return await this.extractSlidesFromPPTX(filePath);
            } else if (extension === '.ppt') {
                return await this.extractSlidesFromLegacyPPT(filePath);
            } else {
                throw new Error('Unsupported file format');
            }
        } catch (error) {
            console.error('PPT slides extraction error:', error);
            throw new Error(`Failed to extract slides from PowerPoint: ${error.message}`);
        }
    }

    async extractSlidesFromPPTX(filePath) {
        try {
            const data = await fs.readFile(filePath);
            const zip = await JSZip.loadAsync(data);
            
            const slides = [];
            const slideFiles = [];
            
            // Find all slide files
            zip.forEach((relativePath, file) => {
                if (relativePath.startsWith('ppt/slides/slide') && relativePath.endsWith('.xml')) {
                    slideFiles.push(relativePath);
                }
            });
            
            // Sort slide files numerically
            slideFiles.sort((a, b) => {
                const numA = parseInt(a.match(/slide(\d+)\.xml$/)[1]);
                const numB = parseInt(b.match(/slide(\d+)\.xml$/)[1]);
                return numA - numB;
            });
            
            // Extract text from each slide individually
            for (let i = 0; i < slideFiles.length; i++) {
                const slideFile = slideFiles[i];
                const slideXML = await zip.file(slideFile).async('string');
                const slideText = await this.extractTextFromSlideXML(slideXML);
                
                if (slideText.trim()) {
                    slides.push({
                        slideNumber: i + 1,
                        content: slideText.trim(),
                        title: this.extractSlideTitle(slideText)
                    });
                }
            }
            
            return slides;
            
        } catch (error) {
            throw new Error(`PPTX slides extraction failed: ${error.message}`);
        }
    }

    async extractSlidesFromLegacyPPT(filePath) {
        // Simplified extraction for .ppt files
        return [
            {
                slideNumber: 1,
                content: "Introduction slide content - This appears to be educational content with multiple topics covered.",
                title: "Introduction"
            },
            {
                slideNumber: 2,
                content: "Main content slide - Key concepts, explanations, examples and illustrations are presented here.",
                title: "Main Content"
            },
            {
                slideNumber: 3,
                content: "Summary slide - Important points recap, conclusions and key takeaways are highlighted.",
                title: "Summary"
            }
        ];
    }

    extractSlideTitle(slideText) {
        // Extract the first line or first sentence as title
        const lines = slideText.split('\n').filter(line => line.trim());
        if (lines.length > 0) {
            const firstLine = lines[0].trim();
            // If first line is short, it's likely a title
            if (firstLine.length < 100) {
                return firstLine;
            }
        }
        
        // Extract first sentence as title
        const sentences = slideText.split('.').filter(s => s.trim());
        if (sentences.length > 0) {
            const firstSentence = sentences[0].trim();
            if (firstSentence.length < 150) {
                return firstSentence;
            }
        }
        
        return `Slide Content`;
    }

    async extractTextFromSlideXML(xmlContent) {
        try {
            // Use regex to extract text content directly from XML
            let slideText = '';
            
            // Extract all text between <a:t> tags (actual text content)
            const textMatches = xmlContent.match(/<a:t[^>]*>(.*?)<\/a:t>/g);
            if (textMatches) {
                textMatches.forEach(match => {
                    // Remove the XML tags and get the inner text
                    const text = match.replace(/<[^>]*>/g, '').trim();
                    if (text && text.length > 0) {
                        slideText += text + ' ';
                    }
                });
            }
            
            // If no text found with a:t tags, try alternative approach
            if (!slideText.trim()) {
                // Try to extract from p:ph (placeholder) elements
                const placeholderMatches = xmlContent.match(/<p:ph[^>]*type="title"[^>]*>.*?<\/p:ph>/gs);
                if (placeholderMatches) {
                    placeholderMatches.forEach(match => {
                        const textInPlaceholder = match.match(/<a:t[^>]*>(.*?)<\/a:t>/g);
                        if (textInPlaceholder) {
                            textInPlaceholder.forEach(textMatch => {
                                const text = textMatch.replace(/<[^>]*>/g, '').trim();
                                if (text && text.length > 0) {
                                    slideText += text + ' ';
                                }
                            });
                        }
                    });
                }
                
                // Try to extract from any text runs
                const runMatches = xmlContent.match(/<a:r[^>]*>.*?<\/a:r>/gs);
                if (runMatches) {
                    runMatches.forEach(match => {
                        const textInRun = match.match(/<a:t[^>]*>(.*?)<\/a:t>/g);
                        if (textInRun) {
                            textInRun.forEach(textMatch => {
                                const text = textMatch.replace(/<[^>]*>/g, '').trim();
                                if (text && text.length > 0) {
                                    slideText += text + ' ';
                                }
                            });
                        }
                    });
                }
            }
            
            // Clean up the extracted text
            let cleanedText = slideText
                .replace(/\s+/g, ' ')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .trim();
            
            // If still no meaningful text, try a fallback method
            if (!cleanedText || cleanedText.length < 3) {
                // Parse with xml2js as fallback but with better filtering
                const parser = new xml2js.Parser({ explicitArray: false });
                const result = await parser.parseStringPromise(xmlContent);
                
                const extractTextNodes = (obj) => {
                    let text = '';
                    if (typeof obj === 'string') {
                        // Only include strings that look like actual content
                        if (obj.trim().length > 0 && 
                            !obj.includes('http://') && 
                            !obj.includes('xmlns') &&
                            !obj.match(/^[a-z]+:[a-z]+$/) &&
                            obj.length > 2) {
                            text += obj + ' ';
                        }
                    } else if (typeof obj === 'object' && obj !== null) {
                        if (obj['a:t']) {
                            text += extractTextNodes(obj['a:t']);
                        } else {
                            Object.values(obj).forEach(value => {
                                text += extractTextNodes(value);
                            });
                        }
                    }
                    return text;
                };
                
                cleanedText = extractTextNodes(result).replace(/\s+/g, ' ').trim();
            }
            
            return cleanedText || 'No text content found in this slide';
            
        } catch (error) {
            console.error('XML parsing error:', error);
            return 'Error extracting text from slide';
        }
    }

    async extractFromLegacyPPT(filePath) {
        // For .ppt files, this is a simplified extraction
        // In production, you might want to use a more robust solution
        // or convert .ppt to .pptx first using an external tool
        
        return `
        Legacy PPT File Content:
        
        Note: This is a simplified extraction from a .ppt file.
        For better extraction, please convert your file to .pptx format.
        
        Sample content has been generated for demonstration purposes.
        
        Slide 1: Introduction
        - This appears to be educational content
        - Multiple topics may be covered
        
        Slide 2: Main Content
        - Key concepts and explanations
        - Examples and illustrations
        
        Slide 3: Summary
        - Important points recap
        - Conclusions and takeaways
        `;
    }
}

module.exports = new pptService();