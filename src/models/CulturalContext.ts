/**
 * Cultural context and educational information
 */
export interface CulturalContext {
  terms: {
    tamil: string;
    english: string;
    pronunciation: string;
    usage: string;
    culturalNote?: string;
  }[];
  etiquette: {
    category: string;
    rules: string[];
    reasoning: string;
  }[];
  festivals: {
    name: string;
    temples: string[];
    dates: string;
    significance: string;
    crowdLevel: 'low' | 'medium' | 'high' | 'extreme';
  }[];
}

/**
 * Cultural guidance request and response types
 */
export interface CulturalGuidanceRequest {
  templeId?: string;
  topic?: 'etiquette' | 'festivals' | 'terminology' | 'customs';
  language?: 'english' | 'tamil' | 'both';
}

export interface CulturalGuidanceResponse {
  etiquette?: string[];
  terminology?: {
    term: string;
    pronunciation: string;
    meaning: string;
    usage: string;
  }[];
  festivals?: {
    name: string;
    significance: string;
    dates: string;
    crowdLevel: string;
  }[];
  customsExplanation?: string;
}