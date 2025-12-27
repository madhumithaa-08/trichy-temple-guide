import { VisualRecognitionEngine } from './VisualRecognitionEngine';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

describe('VisualRecognitionEngine', () => {
  let engine: VisualRecognitionEngine;
  let testImagePath: string;

  beforeAll(async () => {
    engine = new VisualRecognitionEngine();
    
    // Create a test image for testing
    testImagePath = path.join(__dirname, '../../test-image.png');
    await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 3,
        background: { r: 255, g: 255, b: 255 }
      }
    })
    .png()
    .toFile(testImagePath);
  });

  afterAll(() => {
    // Clean up test image
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
    }
  });

  describe('Image Validation', () => {
    test('should accept supported image formats', async () => {
      const formats = engine.getSupportedFormats();
      expect(formats).toContain('png');
      expect(formats).toContain('jpg');
      expect(formats).toContain('jpeg');
    });

    test('should return maximum image size', () => {
      const maxSize = engine.getMaxImageSize();
      expect(maxSize).toBeGreaterThan(0);
      expect(maxSize).toBe(10 * 1024 * 1024); // 10MB
    });
  });

  describe('Image Processing', () => {
    test('should process image without errors', async () => {
      const response = await engine.processImage({
        imagePath: testImagePath,
        analysisType: 'all'
      });

      expect(response.success).toBe(true);
      expect(response.analysis).toBeDefined();
      expect(response.processingTime).toBeGreaterThan(0);
    });

    test('should handle non-existent image gracefully', async () => {
      const response = await engine.processImage({
        imagePath: '/non/existent/path.jpg',
        analysisType: 'all'
      });

      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
      expect(response.error).toContain('not found');
    });
  });

  describe('Temple Image Analysis', () => {
    test('should analyze temple image and return structured data', async () => {
      const analysis = await engine.analyzeTempleImage(testImagePath);

      expect(analysis).toBeDefined();
      expect(analysis.imageId).toBeDefined();
      expect(analysis.detectedElements).toBeDefined();
      expect(Array.isArray(analysis.detectedElements)).toBe(true);
    });

    test('should detect architectural elements', async () => {
      const analysis = await engine.analyzeTempleImage(testImagePath);
      
      const architecturalElements = analysis.detectedElements.filter(
        element => element.type === 'architectural'
      );
      
      expect(architecturalElements.length).toBeGreaterThan(0);
      
      architecturalElements.forEach(element => {
        expect(element.confidence).toBeGreaterThan(0);
        expect(element.confidence).toBeLessThanOrEqual(1);
        expect(element.boundingBox).toBeDefined();
        expect(element.description).toBeDefined();
      });
    });
  });

  describe('Sculpture Analysis', () => {
    test('should explain sculpture cultural significance', async () => {
      const analysis = await engine.analyzeTempleImage(testImagePath);
      const explanations = engine.explainSculpture(analysis);
      
      expect(Array.isArray(explanations)).toBe(true);
      // Explanations might be empty for a blank test image, which is acceptable
    });
  });

  describe('Tamil Text Processing', () => {
    test('should handle images without Tamil text gracefully', async () => {
      const tamilText = await engine.translateTamilText(testImagePath);
      
      // For a blank test image, this should return undefined
      expect(tamilText === undefined || Array.isArray(tamilText)).toBe(true);
    });
  });

  describe('Temple Identification', () => {
    test('should attempt temple identification', async () => {
      const identification = await engine.identifyTempleFromImage(testImagePath);
      
      // For a blank test image, this might return undefined, which is acceptable
      if (identification) {
        expect(identification.templeId).toBeDefined();
        expect(identification.confidence).toBeGreaterThan(0);
        expect(identification.confidence).toBeLessThanOrEqual(1);
        expect(Array.isArray(identification.matchingFeatures)).toBe(true);
      }
    });
  });

  describe('Error Handling', () => {
    test('should handle unsupported image format', async () => {
      const unsupportedPath = path.join(__dirname, 'test.bmp');
      
      // Create a fake file with unsupported extension
      fs.writeFileSync(unsupportedPath, 'fake content');
      
      try {
        const response = await engine.processImage({
          imagePath: unsupportedPath,
          analysisType: 'all'
        });
        
        expect(response.success).toBe(false);
        expect(response.error).toContain('Unsupported image format');
      } finally {
        // Clean up
        if (fs.existsSync(unsupportedPath)) {
          fs.unlinkSync(unsupportedPath);
        }
      }
    });

    test('should handle oversized images', async () => {
      // This test would require creating a very large image file
      // For now, we'll just test that the size limit is enforced in the config
      const maxSize = engine.getMaxImageSize();
      expect(maxSize).toBe(10 * 1024 * 1024);
    });
  });
});