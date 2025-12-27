import { Temple, CulturalContext } from '../models';
import * as fs from 'fs';
import * as path from 'path';

interface TempleDataFile {
  temples: Temple[];
  culturalContext: CulturalContext;
}

/**
 * Local Data Store - Manages local JSON-based data storage
 */
export class LocalDataStore {
  private readonly dataFilePath: string;

  constructor(dataFilePath?: string) {
    this.dataFilePath = dataFilePath || path.join(__dirname, 'temple-data.json');
  }

  /**
   * Load temple data from local storage
   */
  loadTempleData(): Temple[] {
    try {
      const data = this.loadDataFile();
      return data.temples;
    } catch (error) {
      console.error('Error loading temple data:', error);
      return [];
    }
  }

  /**
   * Save temple data to local storage
   */
  saveTempleData(temples: Temple[]): void {
    try {
      const data = this.loadDataFile();
      data.temples = temples;
      this.saveDataFile(data);
    } catch (error) {
      console.error('Error saving temple data:', error);
      throw new Error('Failed to save temple data');
    }
  }

  /**
   * Load cultural context data
   */
  loadCulturalContext(): CulturalContext {
    try {
      const data = this.loadDataFile();
      return data.culturalContext;
    } catch (error) {
      console.error('Error loading cultural context:', error);
      return {
        terms: [],
        etiquette: [],
        festivals: []
      };
    }
  }

  /**
   * Save cultural context data
   */
  saveCulturalContext(context: CulturalContext): void {
    try {
      const data = this.loadDataFile();
      data.culturalContext = context;
      this.saveDataFile(data);
    } catch (error) {
      console.error('Error saving cultural context:', error);
      throw new Error('Failed to save cultural context');
    }
  }

  /**
   * Get cultural context data (alias for loadCulturalContext for consistency)
   */
  getCulturalContext(): CulturalContext {
    return this.loadCulturalContext();
  }

  /**
   * Get temple by ID
   */
  getTempleById(templeId: string): Temple | null {
    try {
      const temples = this.loadTempleData();
      return temples.find(temple => temple.id === templeId) || null;
    } catch (error) {
      console.error('Error getting temple by ID:', error);
      return null;
    }
  }

  /**
   * Get all temples
   */
  getAllTemples(): Temple[] {
    return this.loadTempleData();
  }

  /**
   * Validate data integrity on load
   */
  validateDataIntegrity(): boolean {
    try {
      const data = this.loadDataFile();
      
      // Validate temples array exists and has valid structure
      if (!Array.isArray(data.temples)) {
        console.error('Invalid temple data: temples is not an array');
        return false;
      }

      // Validate each temple has required fields
      for (const temple of data.temples) {
        if (!this.validateTempleStructure(temple)) {
          console.error(`Invalid temple structure for temple: ${temple.id || 'unknown'}`);
          return false;
        }
      }

      // Validate cultural context structure
      if (!this.validateCulturalContextStructure(data.culturalContext)) {
        console.error('Invalid cultural context structure');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating data integrity:', error);
      return false;
    }
  }

  /**
   * Load the complete data file
   */
  private loadDataFile(): TempleDataFile {
    if (!fs.existsSync(this.dataFilePath)) {
      throw new Error(`Data file not found: ${this.dataFilePath}`);
    }

    const fileContent = fs.readFileSync(this.dataFilePath, 'utf-8');
    return JSON.parse(fileContent);
  }

  /**
   * Save the complete data file
   */
  private saveDataFile(data: TempleDataFile): void {
    const fileContent = JSON.stringify(data, null, 2);
    fs.writeFileSync(this.dataFilePath, fileContent, 'utf-8');
  }

  /**
   * Validate temple structure
   */
  private validateTempleStructure(temple: any): boolean {
    const requiredFields = [
      'id', 'name', 'location', 'significance', 
      'visitingInfo', 'cultural', 'practical'
    ];

    for (const field of requiredFields) {
      if (!temple[field]) {
        return false;
      }
    }

    // Validate nested required fields
    if (!temple.name.english || !temple.name.tamil || !temple.name.pronunciation) {
      return false;
    }

    if (!temple.location.address || !temple.location.coordinates) {
      return false;
    }

    if (!temple.significance.deity || !temple.significance.category) {
      return false;
    }

    return true;
  }

  /**
   * Validate cultural context structure
   */
  private validateCulturalContextStructure(context: any): boolean {
    if (!context) {
      return false;
    }

    if (!Array.isArray(context.terms) || 
        !Array.isArray(context.etiquette) || 
        !Array.isArray(context.festivals)) {
      return false;
    }

    return true;
  }
}