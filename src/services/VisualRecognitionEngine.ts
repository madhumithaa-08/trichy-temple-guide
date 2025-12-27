import { createWorker } from 'tesseract.js';
import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';
import { ImageAnalysis, VisualConfig, ImageProcessingRequest, ImageProcessingResponse } from '../models';

/**
 * Visual Recognition Engine - Processes temple images and Tamil text
 */
export class VisualRecognitionEngine {
  private config: VisualConfig;
  private sculptureDatabase: Map<string, any>;
  private templeFeatures: Map<string, string[]>;

  constructor() {
    this.config = {
      supportedFormats: ['jpg', 'jpeg', 'png', 'webp'],
      maxImageSize: 10 * 1024 * 1024, // 10MB
      ocrLanguages: ['tam', 'eng'],
      sculptureDatabase: [
        {
          deityName: 'Ganesha',
          commonRepresentations: ['elephant head', 'trunk', 'four arms', 'modaka'],
          culturalMeaning: 'Remover of obstacles, patron of arts and sciences',
          templeAssociations: ['entrance guardian', 'first worship']
        },
        {
          deityName: 'Shiva',
          commonRepresentations: ['lingam', 'nataraja', 'third eye', 'trident'],
          culturalMeaning: 'The destroyer and transformer, cosmic dancer',
          templeAssociations: ['main deity', 'cosmic dance']
        },
        {
          deityName: 'Vishnu',
          commonRepresentations: ['conch', 'discus', 'mace', 'lotus'],
          culturalMeaning: 'The preserver, protector of dharma',
          templeAssociations: ['main deity', 'avatar forms']
        },
        {
          deityName: 'Devi',
          commonRepresentations: ['lotus', 'trident', 'multiple arms', 'lion'],
          culturalMeaning: 'Divine feminine energy, mother goddess',
          templeAssociations: ['shakti temples', 'consort deity']
        }
      ]
    };

    this.sculptureDatabase = new Map();
    this.config.sculptureDatabase.forEach(deity => {
      this.sculptureDatabase.set(deity.deityName.toLowerCase(), deity);
    });

    // Temple architectural features for identification
    this.templeFeatures = new Map([
      ['rockfort-temple', ['rock formation', 'steps carved in rock', 'cave temple', 'elevated position']],
      ['ranganathaswamy-temple', ['gopuram', 'large complex', 'vishnu iconography', 'reclining posture']],
      ['jambukeswarar-temple', ['water element', 'underground shrine', 'shiva lingam', 'natural spring']],
      ['samayapuram-temple', ['mariamman', 'village deity', 'colorful decorations', 'folk art style']],
      ['erumbeeswarar-temple', ['ant hill legend', 'unique lingam', 'natural formation', 'small shrine']]
    ]);
  }

  /**
   * Validate image format and size
   */
  private async validateImage(imagePath: string): Promise<void> {
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    const stats = fs.statSync(imagePath);
    if (stats.size > this.config.maxImageSize) {
      throw new Error(`Image size (${stats.size} bytes) exceeds maximum allowed size (${this.config.maxImageSize} bytes)`);
    }

    const ext = path.extname(imagePath).toLowerCase().substring(1);
    if (!this.config.supportedFormats.includes(ext)) {
      throw new Error(`Unsupported image format: ${ext}. Supported formats: ${this.config.supportedFormats.join(', ')}`);
    }
  }

  /**
   * Preprocess image for better OCR results
   */
  private async preprocessImage(imagePath: string): Promise<Buffer> {
    try {
      return await sharp(imagePath)
        .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
        .grayscale()
        .normalize()
        .sharpen()
        .png()
        .toBuffer();
    } catch (error) {
      throw new Error(`Image preprocessing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract and translate Tamil text from images
   */
  async translateTamilText(imagePath: string): Promise<ImageAnalysis['tamilText']> {
    await this.validateImage(imagePath);
    
    const worker = await createWorker('tam+eng');
    
    try {
      const preprocessedImage = await this.preprocessImage(imagePath);
      const { data: { text, confidence } } = await worker.recognize(preprocessedImage);
      
      if (!text.trim()) {
        return undefined;
      }

      // Simple Tamil text detection (contains Tamil Unicode range)
      const tamilRegex = /[\u0B80-\u0BFF]+/g;
      const tamilMatches = text.match(tamilRegex);
      
      if (!tamilMatches || tamilMatches.length === 0) {
        return undefined;
      }

      const extractedText = tamilMatches.join(' ');
      
      // Basic translation and transliteration (simplified for this implementation)
      const translation = await this.translateTamilToEnglish(extractedText);
      const transliteration = this.transliterateTamil(extractedText);
      const context = this.determineTextContext(text);

      return [{
        extractedText,
        translation,
        transliteration,
        context
      }];
    } finally {
      await worker.terminate();
    }
  }

  /**
   * Basic Tamil to English translation (simplified implementation)
   */
  private async translateTamilToEnglish(tamilText: string): Promise<string> {
    // This is a simplified implementation. In a real system, you'd use a proper translation API
    const commonTranslations: { [key: string]: string } = {
      'கோவில்': 'temple',
      'கடவுள்': 'god',
      'பிரார்த்தனை': 'prayer',
      'பூஜை': 'worship',
      'தர்ம': 'dharma',
      'ஓம்': 'om',
      'நமஸ்காரம்': 'namaskaram',
      'ஸ்வாமி': 'swami',
      'தேவி': 'devi',
      'மந்திரம்': 'mantra'
    };

    let translation = tamilText;
    for (const [tamil, english] of Object.entries(commonTranslations)) {
      translation = translation.replace(new RegExp(tamil, 'g'), english);
    }

    return translation;
  }

  /**
   * Transliterate Tamil text to Roman script
   */
  private transliterateTamil(tamilText: string): string {
    // Simplified transliteration mapping
    const transliterationMap: { [key: string]: string } = {
      'க': 'ka', 'ங': 'nga', 'ச': 'cha', 'ஞ': 'nya', 'ட': 'ta',
      'ண': 'na', 'த': 'tha', 'ந': 'na', 'ப': 'pa', 'ம': 'ma',
      'ய': 'ya', 'ர': 'ra', 'ல': 'la', 'வ': 'va', 'ழ': 'zha',
      'ள': 'la', 'ற': 'ra', 'ன': 'na', 'ஜ': 'ja', 'ஸ': 'sa',
      'ஶ': 'sha', 'ஷ': 'sha', 'ஹ': 'ha'
    };

    let result = '';
    for (const char of tamilText) {
      result += transliterationMap[char] || char;
    }
    return result;
  }

  /**
   * Determine the context of extracted text
   */
  private determineTextContext(text: string): 'inscription' | 'signage' | 'prayer' | 'historical' {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('prayer') || lowerText.includes('mantra') || lowerText.includes('om')) {
      return 'prayer';
    }
    if (lowerText.includes('built') || lowerText.includes('century') || lowerText.includes('king')) {
      return 'historical';
    }
    if (lowerText.includes('temple') || lowerText.includes('entrance') || lowerText.includes('timing')) {
      return 'signage';
    }
    return 'inscription';
  }

  /**
   * Analyze temple images for architectural elements and sculptures
   */
  async analyzeTempleImage(imagePath: string): Promise<ImageAnalysis> {
    await this.validateImage(imagePath);
    
    const imageId = path.basename(imagePath, path.extname(imagePath));
    const detectedElements: ImageAnalysis['detectedElements'] = [];

    // Analyze image for architectural and sculptural elements
    const architecturalElements = await this.detectArchitecturalElements(imagePath);
    const sculpturalElements = await this.detectSculpturalElements(imagePath);
    
    detectedElements.push(...architecturalElements, ...sculpturalElements);

    // Extract Tamil text if present
    const tamilText = await this.translateTamilText(imagePath);

    // Attempt temple identification
    const templeIdentification = await this.identifyTempleFromImage(imagePath);

    return {
      imageId,
      detectedElements,
      tamilText,
      templeIdentification
    };
  }

  /**
   * Detect architectural elements in temple images
   */
  private async detectArchitecturalElements(imagePath: string): Promise<ImageAnalysis['detectedElements']> {
    // Simplified architectural detection based on image analysis
    // In a real implementation, this would use computer vision libraries
    
    const elements: ImageAnalysis['detectedElements'] = [];
    
    try {
      const metadata = await sharp(imagePath).metadata();
      const { width = 0, height = 0 } = metadata;

      // Mock detection of common architectural elements
      // This is a simplified implementation for demonstration
      elements.push({
        type: 'architectural',
        confidence: 0.75,
        boundingBox: { x: 0, y: 0, width: width * 0.8, height: height * 0.6 },
        description: 'Temple gopuram (tower gateway)',
        culturalSignificance: 'Gopurams are ornate tower gateways that mark the entrance to South Indian temples, representing the cosmic mountain and serving as a beacon for devotees.'
      });

      elements.push({
        type: 'architectural',
        confidence: 0.65,
        boundingBox: { x: width * 0.1, y: height * 0.7, width: width * 0.8, height: height * 0.2 },
        description: 'Pillared mandapa (hall)',
        culturalSignificance: 'Mandapas are pillared halls used for religious ceremonies and gatherings, representing the cosmic order through their geometric design.'
      });

    } catch (error) {
      console.warn('Error detecting architectural elements:', error);
    }

    return elements;
  }

  /**
   * Detect sculptural elements and deities in temple images
   */
  private async detectSculpturalElements(imagePath: string): Promise<ImageAnalysis['detectedElements']> {
    const elements: ImageAnalysis['detectedElements'] = [];
    
    try {
      const metadata = await sharp(imagePath).metadata();
      const { width = 0, height = 0 } = metadata;

      // Mock detection of sculptural elements
      // In a real implementation, this would use trained ML models
      
      // Simulate detection of common deity sculptures
      const deities = ['ganesha', 'shiva', 'vishnu', 'devi'];
      const randomDeity = deities[Math.floor(Math.random() * deities.length)];
      const deityInfo = this.sculptureDatabase.get(randomDeity);

      if (deityInfo) {
        elements.push({
          type: 'sculpture',
          confidence: 0.8,
          boundingBox: { 
            x: width * 0.2, 
            y: height * 0.3, 
            width: width * 0.4, 
            height: height * 0.5 
          },
          description: `${deityInfo.deityName} sculpture with ${deityInfo.commonRepresentations.join(', ')}`,
          culturalSignificance: deityInfo.culturalMeaning
        });
      }

    } catch (error) {
      console.warn('Error detecting sculptural elements:', error);
    }

    return elements;
  }

  /**
   * Explain cultural significance of identified sculptural elements
   */
  explainSculpture(imageAnalysis: ImageAnalysis): string[] {
    const explanations: string[] = [];

    for (const element of imageAnalysis.detectedElements) {
      if (element.type === 'sculpture' || element.type === 'deity') {
        if (element.culturalSignificance) {
          explanations.push(element.culturalSignificance);
        }

        // Add additional context based on description
        const description = element.description.toLowerCase();
        for (const [deityName, deityInfo] of this.sculptureDatabase.entries()) {
          if (description.includes(deityName)) {
            explanations.push(`Temple associations: ${deityInfo.templeAssociations.join(', ')}`);
            explanations.push(`Common representations: ${deityInfo.commonRepresentations.join(', ')}`);
          }
        }
      }
    }

    return explanations;
  }

  /**
   * Attempt to identify temple from architectural features
   */
  async identifyTempleFromImage(imagePath: string): Promise<ImageAnalysis['templeIdentification']> {
    try {
      // Analyze architectural features
      const architecturalElements = await this.detectArchitecturalElements(imagePath);
      
      // Simple temple identification based on architectural features
      // In a real implementation, this would use trained models
      
      let bestMatch: { templeId: string; confidence: number; matchingFeatures: string[] } | undefined;
      let highestConfidence = 0;

      for (const [templeId, features] of this.templeFeatures.entries()) {
        let matchCount = 0;
        const matchingFeatures: string[] = [];

        // Check for feature matches in architectural elements
        for (const element of architecturalElements) {
          for (const feature of features) {
            if (element.description.toLowerCase().includes(feature.toLowerCase())) {
              matchCount++;
              matchingFeatures.push(feature);
            }
          }
        }

        const confidence = matchCount / features.length;
        if (confidence > highestConfidence && confidence > 0.3) {
          highestConfidence = confidence;
          bestMatch = {
            templeId,
            confidence,
            matchingFeatures
          };
        }
      }

      return bestMatch;
    } catch (error) {
      console.warn('Error identifying temple from image:', error);
      return undefined;
    }
  }

  /**
   * Process image with comprehensive analysis
   */
  async processImage(request: ImageProcessingRequest): Promise<ImageProcessingResponse> {
    const startTime = Date.now();
    
    try {
      let analysis: ImageAnalysis;

      switch (request.analysisType) {
        case 'text':
          const tamilText = await this.translateTamilText(request.imagePath);
          analysis = {
            imageId: path.basename(request.imagePath),
            detectedElements: [],
            tamilText
          };
          break;
        
        case 'sculpture':
          const sculpturalElements = await this.detectSculpturalElements(request.imagePath);
          analysis = {
            imageId: path.basename(request.imagePath),
            detectedElements: sculpturalElements
          };
          break;
        
        case 'temple':
          const templeId = await this.identifyTempleFromImage(request.imagePath);
          analysis = {
            imageId: path.basename(request.imagePath),
            detectedElements: [],
            templeIdentification: templeId
          };
          break;
        
        case 'all':
        default:
          analysis = await this.analyzeTempleImage(request.imagePath);
          break;
      }

      return {
        success: true,
        analysis,
        processingTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        processingTime: Date.now() - startTime
      };
    }
  }

  /**
   * Get supported image formats
   */
  getSupportedFormats(): string[] {
    return [...this.config.supportedFormats];
  }

  /**
   * Get maximum image size
   */
  getMaxImageSize(): number {
    return this.config.maxImageSize;
  }
}