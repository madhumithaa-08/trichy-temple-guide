# Trichy Temple Guide - Design Document

## Overview

The Trichy Temple Guide is a Node.js-based local cultural assistant that provides intelligent temple recommendations and cultural guidance for Tiruchirappalli. The system combines structured temple data with cultural context to deliver personalized, culturally-aware recommendations through a command-line interface. The architecture emphasizes local knowledge accuracy, cultural sensitivity, and practical utility for both tourists and residents.

## Architecture

The system follows a layered architecture with clear separation between data management, business logic, and user interface:

```
┌─────────────────────────────────────┐
│           CLI Interface             │
├─────────────────────────────────────┤
│        Recommendation Engine        │
├─────────────────────────────────────┤
│     Cultural Context Manager        │
├─────────────────────────────────────┤
│        Temple Data Repository       │
├─────────────────────────────────────┤
│         Local Data Store            │
└─────────────────────────────────────┘
```

**Key Architectural Principles:**
- **Cultural Authenticity**: All recommendations and information maintain cultural accuracy based on local knowledge
- **Extensibility**: Modular design allows easy addition of new temples, cultural contexts, and features
- **Performance**: In-memory data structures with efficient search and filtering algorithms
- **Offline-First**: All cultural data embedded locally, no external API dependencies for core functionality

## Components and Interfaces

### Temple Data Repository
**Responsibility**: Manages temple information, cultural context, and local knowledge
**Key Methods**:
- `getAllTemples()`: Returns complete temple dataset
- `getTempleById(id)`: Retrieves specific temple details
- `searchTemples(query, language)`: Performs multilingual temple search
- `getTemplesByCategory(category)`: Filters temples by significance or type

### Recommendation Engine
**Responsibility**: Generates personalized temple recommendations based on user preferences
**Key Methods**:
- `getRecommendations(preferences)`: Returns ranked temple suggestions
- `planTempleRoute(temples, constraints)`: Optimizes visiting sequence
- `filterByAccessibility(temples, constraints)`: Applies accessibility filters
- `calculateTravelTimes(origin, temples)`: Estimates transportation duration

### Cultural Context Manager
**Responsibility**: Provides cultural education and etiquette guidance
**Key Methods**:
- `getTempleEtiquette(templeId)`: Returns specific cultural guidelines
- `translateTerm(term, targetLanguage)`: Provides Tamil-English translations
- `getFestivalInfo(templeId, dateRange)`: Returns festival calendar data
- `getCulturalExplanation(concept)`: Explains cultural practices and significance

### Visual Recognition Engine
**Responsibility**: Processes temple images and Tamil text for cultural interpretation
**Key Methods**:
- `analyzeTempleImage(imagePath)`: Identifies architectural elements and sculptures in temple photos
- `translateTamilText(imagePath)`: Extracts and translates Tamil inscriptions from images
- `explainSculpture(imageAnalysis)`: Provides cultural significance of identified sculptural elements
- `identifyTempleFromImage(imagePath)`: Attempts to identify which temple is shown in the image

### CLI Interface
**Responsibility**: Handles user interaction and command processing
**Key Methods**:
- `displayWelcome()`: Shows introduction and available commands
- `processCommand(input)`: Parses and routes user commands
- `displayTempleInfo(temple)`: Formats and presents temple details
- `displayRecommendations(temples)`: Shows ranked temple suggestions
- `processImageUpload(imagePath)`: Handles image analysis requests and displays results

## Data Models

### Temple Model
```typescript
interface Temple {
  id: string;
  name: {
    english: string;
    tamil: string;
    pronunciation: string;
  };
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
    distanceFromJunction: number;
  };
  significance: {
    deity: string;
    category: 'major' | 'historic' | 'local';
    specialFeatures: string[];
    culturalImportance: number; // 1-10 scale
  };
  visitingInfo: {
    timings: { open: string; close: string; breaks?: string[] };
    bestTimes: string[];
    physicalRequirements: {
      steps: number;
      walkingDistance: number;
      accessibility: 'easy' | 'moderate' | 'challenging';
    };
  };
  cultural: {
    etiquette: string[];
    dressCode: { men: string[]; women: string[] };
    rituals: { name: string; time: string; significance: string }[];
    festivals: { name: string; period: string; significance: string }[];
  };
  practical: {
    transportation: { mode: string; cost: number; duration: string }[];
    prasadam: { item: string; significance: string; availability: string }[];
    nearbyFood: { name: string; specialty: string; distance: number }[];
  };
}
```

### User Preferences Model
```typescript
interface UserPreferences {
  availableTime: number; // hours
  interests: ('spiritual' | 'architectural' | 'historical' | 'cultural')[];
  mobilityConstraints?: {
    maxSteps: number;
    maxWalkingDistance: number;
  };
  dietaryRestrictions?: string[];
  languagePreference: 'english' | 'tamil' | 'both';
  experienceLevel: 'first-time' | 'familiar' | 'local';
}
```

### Cultural Context Model
```typescript
interface CulturalContext {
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
```

### Image Analysis Model
```typescript
interface ImageAnalysis {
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
```

### Visual Recognition Configuration
```typescript
interface VisualConfig {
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
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Recommendation Ranking Consistency
*For any* user preferences with specified time and interests, the recommendation system should return a ranked list where each temple includes timing, significance details, and the ranking reflects the user's preferences appropriately
**Validates: Requirements 1.1**

### Property 2: Information Completeness
*For any* temple information request, the response should contain all required information categories: cultural significance, visiting times, rituals, transportation options, practical details, dress codes, and nearby amenities
**Validates: Requirements 1.2, 1.3, 2.2, 2.3, 4.1, 4.3**

### Property 3: Accessibility Filtering Accuracy
*For any* user mobility constraints, all recommended temples should meet the specified accessibility criteria, and physical requirements should be clearly highlighted
**Validates: Requirements 1.4**

### Property 4: Route Optimization Validity
*For any* set of multiple temples, the suggested visiting sequence should minimize total travel time while respecting temple operating hours and crowd patterns
**Validates: Requirements 1.5, 3.3**

### Property 5: Cultural Guidance Completeness
*For any* cultural guidance request, the response should include temple etiquette rules, dress codes, behavior expectations, photography restrictions, and local customs that differ from general Hindu practices
**Validates: Requirements 2.1, 2.4**

### Property 6: Festival Information Completeness
*For any* festival information request, the response should include calendar details, cultural significance, crowd expectations, special rituals, processions, and importance rankings
**Validates: Requirements 2.5, 6.1, 6.2, 6.4**

### Property 7: Transportation Information Completeness
*For any* transportation request, the response should include multiple transport options with current costs, estimated travel times, and local tips about fares and reliability
**Validates: Requirements 3.1, 3.5**

### Property 8: Timing Information Completeness
*For any* temple timing request, the response should include daily schedules, special ritual timings, and closure periods
**Validates: Requirements 3.2**

### Property 9: Crowd Management Responsiveness
*For any* scenario where crowd or traffic information indicates peak conditions, the system should provide warnings and suggest alternative timing or crowd avoidance strategies
**Validates: Requirements 3.4, 6.3**

### Property 10: Food Recommendation Completeness
*For any* food recommendation request, the response should include traditional restaurants with specialties, price ranges, and local favorites known primarily to residents
**Validates: Requirements 4.2, 4.5**

### Property 11: Dietary Filtering Accuracy
*For any* specified dietary restrictions, all food recommendations should meet the restrictions while maintaining cultural authenticity
**Validates: Requirements 4.4**

### Property 12: Multilingual Search Completeness
*For any* search query in Tamil or English, results should include both Tamil and English information, phonetic pronunciations for Tamil terms, and alternative local names
**Validates: Requirements 5.1, 5.2, 5.3**

### Property 13: Fuzzy Search Effectiveness
*For any* partial or misspelled search terms, the system should provide relevant suggestions that help users find correct temple names or cultural terms
**Validates: Requirements 5.4**

### Property 14: Cultural Term Explanation Completeness
*For any* cultural term search, the response should include comprehensive explanations with context-specific usage examples
**Validates: Requirements 5.5**

### Property 15: Festival Period Information Updates
*For any* active festival period, transportation and timing information should reflect festival-related changes and crowd impacts
**Validates: Requirements 6.5**

### Property 16: Tamil Text Translation Accuracy
*For any* image containing Tamil text, the system should extract the text accurately and provide both English translation and phonetic transliteration
**Validates: Visual Recognition Requirements**

### Property 17: Sculpture Cultural Explanation Completeness
*For any* detected sculptural element in temple images, the system should provide cultural significance, deity identification, and contextual meaning
**Validates: Visual Recognition Requirements**

### Property 18: Temple Image Identification Consistency
*For any* temple image with identifiable architectural features, the system should attempt temple identification with confidence scoring and matching feature explanation
**Validates: Visual Recognition Requirements**

## Error Handling

The system implements comprehensive error handling to ensure graceful degradation and helpful user feedback:

### Input Validation
- **Invalid Preferences**: Validate user preference inputs and provide helpful error messages for invalid time ranges, unknown interests, or malformed mobility constraints
- **Search Query Sanitization**: Clean and validate search inputs to prevent injection attacks and handle special characters appropriately
- **Language Detection**: Automatically detect input language and handle mixed-language queries gracefully

### Data Integrity
- **Temple Data Validation**: Ensure all temple records contain required fields and validate data consistency during system initialization
- **Cultural Context Verification**: Validate cultural information for accuracy and completeness, with fallback to general information when specific details are unavailable
- **Festival Calendar Consistency**: Verify festival dates and temple associations, handling calendar conflicts and outdated information

### System Resilience
- **Graceful Degradation**: When specific features fail (e.g., route optimization), provide basic functionality while logging errors for later resolution
- **Fallback Mechanisms**: Implement fallback strategies for missing data, such as providing general temple information when specific cultural details are unavailable
- **User Communication**: Provide clear, actionable error messages that guide users toward successful interactions

### Visual Recognition Error Handling
- **Image Processing Failures**: Handle corrupted images, unsupported formats, and oversized files with clear error messages and format guidance
- **OCR Accuracy Issues**: Provide confidence scores for text extraction and offer manual correction options when OCR confidence is low
- **Sculpture Recognition Limitations**: Clearly communicate when sculptural elements cannot be identified and suggest alternative approaches (manual description, temple context)
- **Network Dependencies**: Handle offline scenarios gracefully when external OCR or image recognition services are unavailable

## Testing Strategy

The testing approach combines unit testing for specific functionality with property-based testing to verify universal correctness properties across all possible inputs.

### Unit Testing Approach
Unit tests will focus on:
- **Specific Examples**: Test known temple data and expected recommendation outcomes
- **Edge Cases**: Handle empty search results, extreme user preferences, and boundary conditions
- **Integration Points**: Verify correct interaction between components like recommendation engine and cultural context manager
- **Error Conditions**: Ensure proper error handling for invalid inputs and system failures
- **Image Processing**: Test image format validation, size limits, and OCR accuracy with known Tamil text samples
- **Visual Recognition**: Verify sculpture identification accuracy using curated temple image datasets

### Property-Based Testing Approach
Property-based tests will use **fast-check** library for JavaScript/TypeScript to verify correctness properties:
- **Minimum 100 iterations** per property test to ensure comprehensive coverage
- **Smart generators** that create realistic user preferences, temple data, and search queries
- **Invariant verification** across all generated inputs to catch edge cases that manual testing might miss
- **Cultural accuracy validation** to ensure recommendations maintain authenticity across all scenarios

Each property-based test will be tagged with comments explicitly referencing the design document property using the format: **Feature: trichy-temple-guide, Property {number}: {property_text}**

### Testing Framework Configuration
- **Unit Tests**: Jest framework with TypeScript support
- **Property Tests**: fast-check library integrated with Jest
- **Image Processing Tests**: Sharp library for image manipulation testing, Tesseract.js for OCR testing
- **Test Coverage**: Minimum 90% code coverage for core business logic
- **Cultural Validation**: Specialized tests to verify cultural accuracy and local knowledge authenticity
- **Visual Recognition Validation**: Curated dataset of temple images with known sculptures and inscriptions for accuracy testing