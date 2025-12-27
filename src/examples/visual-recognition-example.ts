import { VisualRecognitionEngine } from '../services/VisualRecognitionEngine';
import * as path from 'path';

/**
 * Example demonstrating the Visual Recognition Engine capabilities
 */
async function demonstrateVisualRecognition() {
  const engine = new VisualRecognitionEngine();
  
  console.log('=== Trichy Temple Guide - Visual Recognition Engine Demo ===\n');
  
  // Display supported formats and limits
  console.log('Supported Image Formats:', engine.getSupportedFormats().join(', '));
  console.log('Maximum Image Size:', (engine.getMaxImageSize() / (1024 * 1024)).toFixed(1), 'MB\n');
  
  // Example image path (in a real scenario, this would be provided by the user)
  const exampleImagePath = path.join(__dirname, '../data/example-temple.jpg');
  
  console.log('Processing temple image for comprehensive analysis...\n');
  
  try {
    // Comprehensive image analysis
    const response = await engine.processImage({
      imagePath: exampleImagePath,
      analysisType: 'all',
      language: 'both'
    });
    
    if (response.success && response.analysis) {
      const analysis = response.analysis;
      
      console.log(`✅ Image Analysis Complete (${response.processingTime}ms)\n`);
      
      // Display detected elements
      if (analysis.detectedElements.length > 0) {
        console.log('🏛️  Detected Architectural & Sculptural Elements:');
        analysis.detectedElements.forEach((element, index) => {
          console.log(`  ${index + 1}. ${element.type.toUpperCase()}: ${element.description}`);
          console.log(`     Confidence: ${(element.confidence * 100).toFixed(1)}%`);
          if (element.culturalSignificance) {
            console.log(`     Cultural Significance: ${element.culturalSignificance}`);
          }
          console.log('');
        });
      }
      
      // Display Tamil text analysis
      if (analysis.tamilText && analysis.tamilText.length > 0) {
        console.log('📜 Tamil Text Analysis:');
        analysis.tamilText.forEach((text, index) => {
          console.log(`  ${index + 1}. Original Tamil: ${text.extractedText}`);
          console.log(`     Translation: ${text.translation}`);
          console.log(`     Transliteration: ${text.transliteration}`);
          console.log(`     Context: ${text.context}`);
          console.log('');
        });
      }
      
      // Display temple identification
      if (analysis.templeIdentification) {
        const temple = analysis.templeIdentification;
        console.log('🏯 Temple Identification:');
        console.log(`  Temple: ${temple.templeId}`);
        console.log(`  Confidence: ${(temple.confidence * 100).toFixed(1)}%`);
        console.log(`  Matching Features: ${temple.matchingFeatures.join(', ')}`);
        console.log('');
      }
      
      // Demonstrate sculpture explanation
      const sculptureExplanations = engine.explainSculpture(analysis);
      if (sculptureExplanations.length > 0) {
        console.log('🎭 Cultural Explanations:');
        sculptureExplanations.forEach((explanation, index) => {
          console.log(`  ${index + 1}. ${explanation}`);
        });
        console.log('');
      }
      
    } else {
      console.log('❌ Image analysis failed:', response.error);
      console.log('\n📝 Note: This example requires an actual temple image file.');
      console.log('   In a real application, users would upload their temple photos.');
    }
    
    // Demonstrate individual analysis types
    console.log('\n=== Individual Analysis Types ===\n');
    
    // Text-only analysis
    console.log('📖 Text-only Analysis:');
    const textResponse = await engine.processImage({
      imagePath: exampleImagePath,
      analysisType: 'text'
    });
    
    if (textResponse.success) {
      console.log('   ✅ Tamil text extraction completed');
    } else {
      console.log('   ℹ️  No Tamil text detected or image not found');
    }
    
    // Sculpture-only analysis
    console.log('\n🗿 Sculpture-only Analysis:');
    const sculptureResponse = await engine.processImage({
      imagePath: exampleImagePath,
      analysisType: 'sculpture'
    });
    
    if (sculptureResponse.success) {
      console.log('   ✅ Sculptural element detection completed');
    } else {
      console.log('   ℹ️  No sculptures detected or image not found');
    }
    
    // Temple identification only
    console.log('\n🏛️  Temple Identification Only:');
    const templeResponse = await engine.processImage({
      imagePath: exampleImagePath,
      analysisType: 'temple'
    });
    
    if (templeResponse.success) {
      console.log('   ✅ Temple identification completed');
    } else {
      console.log('   ℹ️  Temple could not be identified or image not found');
    }
    
  } catch (error) {
    console.error('Error during visual recognition demo:', error);
  }
  
  console.log('\n=== Visual Recognition Engine Features ===');
  console.log('✅ Tamil text extraction and translation');
  console.log('✅ Architectural element detection');
  console.log('✅ Sculptural element identification');
  console.log('✅ Cultural significance explanation');
  console.log('✅ Temple identification from features');
  console.log('✅ Image format validation');
  console.log('✅ Comprehensive error handling');
  console.log('✅ Multiple analysis modes');
  
  console.log('\n📱 Usage in CLI: Users can upload temple photos to get:');
  console.log('   • Tamil inscription translations');
  console.log('   • Deity and sculpture explanations');
  console.log('   • Architectural feature descriptions');
  console.log('   • Temple identification assistance');
  console.log('   • Cultural context and significance');
}

// Run the demonstration
if (require.main === module) {
  demonstrateVisualRecognition().catch(console.error);
}

export { demonstrateVisualRecognition };