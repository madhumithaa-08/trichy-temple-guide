/**
 * Image analysis and visual recognition models
 */
export interface ImageAnalysis {
  imageId: string;
  detectedElements: {
    type: 'sculpture' | 'inscription' | 'architectural' | 'deity';
    confidence: number;
    boundingBox: { x: number; y: number; width: number; height: number };
    description: string;
    culturalSignificance?: string;
  }[];
  tamilText?: {
    extractedText: string;
    translation: string;
    transliteration: string;
    context: 'inscription' | 'signage' | 'prayer' | 'historical';
  }[];
  templeIdentification?: {
    templeId: string;
    confidence: number;
    matchingFeatures: string[];
  };
}

/**
 * Visual recognition configuration and settings
 */
export interface VisualConfig {
  supportedFormats: string[]; // ['jpg', 'png', 'jpeg']
  maxImageSize: number; // bytes
  ocrLanguages: string[]; // ['tam', 'eng']
  sculptureDatabase: {
    deityName: string;
    commonRepresentations: string[];
    culturalMeaning: string;
    templeAssociations: string[];
  }[];
}

/**
 * Image processing request and response types
 */
export interface ImageProcessingRequest {
  imagePath: string;
  analysisType: 'text' | 'sculpture' | 'temple' | 'all';
  language?: 'tamil' | 'english' | 'both';
}

export interface ImageProcessingResponse {
  success: boolean;
  analysis?: ImageAnalysis;
  error?: string;
  processingTime: number;
}