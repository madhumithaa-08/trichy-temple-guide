# 🕉️ Trichy Temple Guide

> **"The Local Guide" - AI Challenge Submission**  
> A culturally-aware AI assistant that understands Tiruchirappalli's temple heritage through authentic local knowledge

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-188%20passing-brightgreen.svg)](#testing)
[![Coverage](https://img.shields.io/badge/Coverage-90%2B%25-brightgreen.svg)](#testing)

## 🎯 Challenge Overview

This project addresses the **"The Local Guide"** theme by building an AI assistant that deeply understands Trichy's temple culture. Using a custom context file (`product.md`), the system learns authentic local knowledge about Tamil customs, temple etiquette, transportation nuances, and cultural significance.

**Key Innovation:** Unlike generic tourist apps, this guide provides insider knowledge that only locals typically possess - from proper temple dress codes to hidden prasadam specialties.

## ✨ Features

### 🏛️ **Cultural Intelligence**
- **Authentic Local Knowledge**: Temple significance, rituals, and cultural context
- **Tamil Language Support**: Bilingual search with phonetic pronunciations
- **Cultural Etiquette**: Dress codes, behavior guidelines, photography rules
- **Festival Calendars**: Timing, significance, and crowd management

### 🤖 **AI-Powered Recommendations**
- **Personalized Suggestions**: Based on time, interests, and mobility constraints
- **Route Optimization**: Efficient temple visiting sequences
- **Accessibility Filtering**: Physical requirements and step counts
- **Crowd Avoidance**: Peak time warnings and alternative suggestions

### 🖼️ **Visual Recognition Engine**
- **Tamil OCR**: Extract and translate temple inscriptions
- **Sculpture Identification**: Cultural significance of architectural elements
- **Temple Recognition**: Identify temples from photos
- **Cultural Explanations**: Contextual meaning of visual elements

### 🚌 **Practical Information**
- **Transportation**: Local costs, travel times, negotiation tips
- **Food Recommendations**: Prasadam specialties and nearby restaurants
- **Timing Details**: Daily schedules, ritual times, closure periods
- **Local Tips**: Insider knowledge for authentic experiences

## 🚀 Quick Start

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd trichy-temple-guide

# Install dependencies
npm install

# Build the application
npm run build
```

### Usage

#### Interactive Mode (Recommended)
```bash
npm start
```

#### Direct Commands
```bash
# Search for temples
node dist/index.js search --query "Srirangam"

# Get personalized recommendations
node dist/index.js recommend --time 6

# Analyze temple images
node dist/index.js analyze-image --file temple-photo.jpg

# Get cultural explanations
node dist/index.js cultural --term "gopuram"
```

#### Global Installation
```bash
npm install -g .
temple-guide  # Use anywhere
```

## 🎮 Interactive Demo

```bash
$ temple-guide

🕉️  WELCOME TO TRICHY TEMPLE GUIDE  🕉️
Your local cultural assistant for Tiruchirappalli temples

temple-guide> search srirangam
🔍 Found 1 temple: Srirangam Temple (ஸ்ரீரங்கம் கோவில்)
   🙏 Lord Vishnu (Sri Ranganathaswamy) | ⭐ major
   📍 Srirangam, Tiruchirappalli, Tamil Nadu

temple-guide> cultural gopuram
📖 CULTURAL EXPLANATION:
Term: gopuram (கோபுரம்)
Pronunciation: go-pu-ram
Explanation: Ornate tower gateway in South Indian temples...
```

## 🏗️ Architecture

### Layered Design
```
┌─────────────────────────────────────┐
│           CLI Interface             │  ← User Interaction
├─────────────────────────────────────┤
│        Recommendation Engine        │  ← AI Logic
├─────────────────────────────────────┤
│     Cultural Context Manager        │  ← Local Knowledge
├─────────────────────────────────────┤
│        Temple Data Repository       │  ← Data Access
├─────────────────────────────────────┤
│         Local Data Store            │  ← Storage Layer
└─────────────────────────────────────┘
```

### Project Structure
```
src/
├── 📁 models/              # Data structures and interfaces
│   ├── Temple.ts           # Temple information model
│   ├── UserPreferences.ts  # User preference types
│   ├── CulturalContext.ts  # Cultural knowledge structures
│   └── ImageAnalysis.ts    # Visual recognition types
├── 📁 services/            # Core business logic
│   ├── RecommendationEngine.ts      # AI recommendation algorithms
│   ├── CulturalContextManager.ts    # Cultural knowledge system
│   ├── VisualRecognitionEngine.ts   # Image processing & OCR
│   ├── SearchEngine.ts              # Multilingual search
│   └── [8 more services...]         # Transportation, timing, etc.
├── 📁 repositories/        # Data access layer
│   └── TempleRepository.ts          # Temple data operations
├── 📁 data/               # Local knowledge base
│   ├── LocalDataStore.ts            # JSON-based storage
│   └── temple-data.json             # Curated temple information
├── 📁 cli/                # Command-line interface
│   ├── CLIInterface.ts              # Interactive user interface
│   └── ArgumentProcessor.ts         # Command parsing
├── 📁 core/               # Application framework
│   └── Application.ts               # Main application orchestrator
└── 📁 utils/              # Shared utilities
    ├── Logger.ts                    # Structured logging
    └── ErrorHandler.ts              # Graceful error management
```

## 🧪 Testing Strategy

### Comprehensive Test Suite (188 Tests Passing)
- **Unit Tests**: Component-specific functionality
- **Property-Based Tests**: Universal correctness across all inputs
- **Integration Tests**: End-to-end workflow validation
- **Cultural Accuracy Tests**: Authentic local knowledge verification

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Property-Based Testing Examples
```typescript
// Validates cultural accuracy across all possible inputs
test('Cultural explanations maintain authenticity', () => {
  fc.assert(fc.property(
    fc.string(), // Any cultural term
    (term) => {
      const explanation = culturalManager.explainTerm(term);
      // Must provide authentic context or graceful fallback
      expect(explanation.culturallyAccurate).toBe(true);
    }
  ), { numRuns: 100 });
});
```

## 🎯 Custom Context Learning

The system learns local nuances through `product.md`, which contains:

### 🏛️ **Temple Knowledge**
- Historical significance and architectural details
- Deity information and spiritual importance
- Local legends and cultural stories

### 🎭 **Cultural Context**
- Tamil terminology with pronunciations
- Traditional customs and modern adaptations
- Regional variations in practices

### 🚌 **Practical Information**
- Transportation costs and local negotiation tips
- Food recommendations from local favorites
- Timing insights based on crowd patterns

### 📅 **Festival Intelligence**
- Calendar details with cultural significance
- Crowd management and timing strategies
- Special rituals and their meanings

## 🌟 Key Innovations

### 1. **Cultural Authenticity Engine**
- Validates recommendations against local customs
- Provides context-aware explanations
- Maintains cultural sensitivity in all interactions

### 2. **Multilingual Intelligence**
- Seamless Tamil-English translation
- Phonetic pronunciation guides
- Cultural context preservation across languages

### 3. **Visual Cultural Recognition**
- Tamil text extraction from temple images
- Architectural element identification
- Cultural significance explanation for sculptures

### 4. **Local Knowledge Integration**
- Insider tips typically known only to residents
- Authentic cost information and negotiation advice
- Hidden gems and local favorites

## 🔧 Development with Kiro

This project showcases how **Kiro accelerated development** through:

### 📋 **Spec-Driven Development**
- Structured requirements in `.kiro/specs/`
- Design documents with architectural decisions
- Task tracking with property-based test requirements

### 🤖 **AI-Assisted Implementation**
- Complex service integration
- Property-based test generation
- Cultural accuracy validation

### 🧪 **Intelligent Testing**
- 188 comprehensive tests
- Property-based testing for edge cases
- Cultural knowledge validation

## 📊 Technical Specifications

- **Language**: TypeScript 5.0+
- **Runtime**: Node.js 18+
- **Testing**: Jest + fast-check (property-based)
- **Architecture**: Layered, dependency-injected
- **Data**: Local JSON with cultural context
- **OCR**: Tesseract.js for Tamil text recognition
- **CLI**: Interactive readline interface

## 🤝 Contributing

This project demonstrates cultural AI development. Contributions should:
1. Maintain cultural authenticity
2. Include property-based tests
3. Follow the established architecture
4. Respect local customs and traditions

## 📜 License

MIT License - Built for the "Local Guide" AI Challenge

---

**🏛️ Built with respect for Tamil culture and Trichy's temple heritage**  
*"Technology serving tradition, AI understanding authenticity"*