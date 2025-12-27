# Trichy Temple Guide - Integration Documentation

## Overview

This document describes the integrated application architecture and how all components work together to provide a comprehensive temple guide experience.

## Architecture

The application follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────┐
│           CLI Interface             │
├─────────────────────────────────────┤
│        Application Core             │
├─────────────────────────────────────┤
│     Configuration & Logging         │
├─────────────────────────────────────┤
│        Business Services            │
├─────────────────────────────────────┤
│        Data Repositories            │
├─────────────────────────────────────┤
│         Local Data Store            │
└─────────────────────────────────────┘
```

## Key Components

### 1. Application Core (`src/core/Application.ts`)
- **Purpose**: Main application orchestrator
- **Responsibilities**:
  - Application lifecycle management
  - Service initialization and dependency injection
  - Command-line argument processing
  - Mode determination (interactive, command, batch)
  - Error handling and graceful shutdown

### 2. Configuration Management (`src/config/AppConfig.ts`)
- **Purpose**: Centralized configuration management
- **Features**:
  - Environment-specific settings
  - Configuration file loading
  - Environment variable overrides
  - Configuration validation
  - Runtime configuration updates

### 3. Logging System (`src/utils/Logger.ts`)
- **Purpose**: Structured logging with multiple outputs
- **Features**:
  - Multiple log levels (DEBUG, INFO, WARN, ERROR)
  - Console and file output
  - Contextual logging
  - Performance metrics logging
  - User action tracking

### 4. Error Handling (`src/utils/ErrorHandler.ts`)
- **Purpose**: Comprehensive error management
- **Features**:
  - Structured error types and severity levels
  - User-friendly error messages
  - Error recovery strategies
  - Graceful degradation
  - Error logging and reporting

### 5. CLI Argument Processing (`src/cli/ArgumentProcessor.ts`)
- **Purpose**: Command-line interface management
- **Features**:
  - Command parsing and validation
  - Option handling with type checking
  - Help generation
  - Multiple application modes
  - Command-specific help

## Application Modes

### Interactive Mode (Default)
```bash
temple-guide
```
- Full CLI interface with menu-driven interaction
- Real-time user input processing
- Interactive preference setting
- Continuous session until user exits

### Command Mode
```bash
temple-guide search --query "Srirangam"
temple-guide recommend --time 6 --interests "spiritual,architectural"
temple-guide temple --id "rockfort"
```
- Single command execution
- Direct result output
- Suitable for scripting and automation

### Batch Mode
```bash
temple-guide --batch < commands.txt
```
- Multiple command execution from file or stdin
- Non-interactive processing
- Suitable for bulk operations

### Help Mode
```bash
temple-guide --help
temple-guide search --help
```
- Display usage information
- Command-specific help
- Examples and options documentation

## Configuration

### Configuration File
Create a `config.json` file based on `config.example.json`:

```json
{
  "logging": {
    "level": "info",
    "enableFileOutput": true,
    "logFilePath": "./logs/temple-guide.log"
  },
  "visualRecognition": {
    "maxImageSize": 5242880,
    "confidenceThreshold": 0.8
  }
}
```

### Environment Variables
```bash
export LOG_LEVEL=debug
export ENABLE_FILE_LOGGING=true
export LOG_FILE_PATH=./temple-guide.log
export MAX_IMAGE_SIZE=10485760
export DISABLE_COLORS=false
```

### Command-line Options
```bash
temple-guide --config ./my-config.json --log-level debug --no-colors
```

## Service Integration

### Service Dependencies
The application initializes services in the correct dependency order:

1. **LocalDataStore** - Base data access
2. **TempleRepository** - Temple data management
3. **CulturalContextManager** - Cultural information
4. **TempleTimingManager** - Timing information
5. **CrowdManagementSystem** - Crowd predictions
6. **RecommendationEngine** - Temple recommendations
7. **SearchEngine** - Search functionality
8. **VisualRecognitionEngine** - Image processing
9. **TransportationManager** - Transportation info
10. **FestivalInformationManager** - Festival data
11. **FoodRecommendationEngine** - Food suggestions

### Service Communication
Services communicate through well-defined interfaces:

```typescript
// Example: Recommendation engine uses multiple services
const recommendationEngine = new RecommendationEngine(templeRepository);
const searchEngine = new SearchEngine(templeRepository, culturalContextManager);
const festivalManager = new FestivalInformationManager(timingManager, crowdManager);
```

## Error Handling Strategy

### Error Types
- **ValidationError**: Input validation failures
- **DataError**: Data access or corruption issues
- **FileError**: File system operations
- **ProcessingError**: Image or data processing failures
- **SystemError**: System-level errors
- **ConfigurationError**: Configuration issues

### Recovery Strategies
1. **Data Recovery**: Fallback to default data when data loading fails
2. **File Recovery**: Alternative file paths or default file creation
3. **Processing Recovery**: Graceful degradation of features
4. **User Guidance**: Clear error messages with suggested actions

### Error Logging
All errors are logged with:
- Timestamp and severity level
- Error context and metadata
- Stack traces for debugging
- User-friendly messages for display

## Performance Considerations

### Initialization
- Services are initialized lazily where possible
- Data validation can be disabled for faster startup
- Configuration caching reduces file I/O

### Memory Management
- Temple data is loaded once and cached
- Image processing uses streaming where possible
- Search indices are built incrementally

### Logging Performance
- Log levels filter unnecessary logging
- File logging is asynchronous
- Structured logging reduces formatting overhead

## Testing Integration

### Unit Tests
Each component has comprehensive unit tests:
```bash
npm test
```

### Integration Tests
Full application workflow tests:
```bash
npm run test:integration
```

### Property-Based Tests
Correctness properties validation:
```bash
npm run test:properties
```

## Deployment

### Build Process
```bash
npm run build
```

### Installation
```bash
npm install -g trichy-temple-guide
temple-guide --help
```

### Docker Support
```dockerfile
FROM node:16-alpine
COPY . /app
WORKDIR /app
RUN npm install && npm run build
CMD ["node", "dist/index.js"]
```

## Monitoring and Maintenance

### Log Analysis
- Application logs contain structured data for analysis
- Performance metrics track operation duration
- User action logs help understand usage patterns

### Health Checks
- Service initialization status
- Data integrity validation
- Configuration validation
- Error rate monitoring

### Updates and Maintenance
- Configuration hot-reloading support
- Graceful shutdown for maintenance
- Data migration utilities
- Service health monitoring

## Troubleshooting

### Common Issues

1. **Service Initialization Failures**
   - Check data file paths in configuration
   - Verify file permissions
   - Review initialization logs

2. **Image Processing Errors**
   - Verify image format support
   - Check file size limits
   - Ensure OCR dependencies are installed

3. **Search Performance Issues**
   - Enable search result caching
   - Adjust fuzzy match thresholds
   - Optimize search indices

4. **Memory Usage**
   - Monitor temple data size
   - Adjust image processing limits
   - Enable garbage collection logging

### Debug Mode
```bash
temple-guide --log-level debug
```

### Verbose Logging
```bash
export LOG_LEVEL=debug
export ENABLE_FILE_LOGGING=true
temple-guide
```

## Future Enhancements

### Planned Features
- Web interface integration
- Database backend support
- Real-time data updates
- Multi-language UI support
- Plugin architecture
- API server mode

### Extensibility Points
- Custom recovery strategies
- Additional data sources
- New recommendation algorithms
- Enhanced image recognition
- Custom CLI commands