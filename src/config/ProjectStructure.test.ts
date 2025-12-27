/**
 * Property-based tests for project structure validation
 * **Feature: trichy-temple-guide, Property 1: Configuration Consistency**
 */
import fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';

describe('Project Structure Validation', () => {
  describe('Property 1: Configuration Consistency', () => {
    /**
     * **Feature: trichy-temple-guide, Property 1: Configuration Consistency**
     * **Validates: Requirements 1.1**
     * 
     * For any project configuration, all configuration files should be consistent
     * with each other in terms of project name, dependencies, and build settings
     */
    it('should maintain configuration consistency across all config files', () => {
      fc.assert(
        fc.property(
          fc.constant(null), // We're testing the actual project structure, not generated data
          () => {
            // Read actual configuration files
            const packageJsonPath = path.join(process.cwd(), 'package.json');
            const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');
            const jestConfigPath = path.join(process.cwd(), 'jest.config.js');

            // Verify all config files exist
            expect(fs.existsSync(packageJsonPath)).toBe(true);
            expect(fs.existsSync(tsconfigPath)).toBe(true);
            expect(fs.existsSync(jestConfigPath)).toBe(true);

            // Parse configuration files
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
            
            // Verify project name consistency
            expect(packageJson.name).toBe('trichy-temple-guide');
            expect(packageJson.description).toContain('Trichy');

            // Verify TypeScript configuration consistency
            expect(tsconfig.compilerOptions.outDir).toBe('./dist');
            expect(tsconfig.compilerOptions.rootDir).toBe('./src');
            expect(packageJson.main).toBe('dist/index.js');

            // Verify build script consistency with TypeScript config
            expect(packageJson.scripts.build).toBe('tsc');
            expect(packageJson.scripts.start).toBe('node dist/index.js');

            // Verify test dependencies are present
            expect(packageJson.devDependencies).toHaveProperty('@types/jest');
            expect(packageJson.devDependencies).toHaveProperty('jest');
            expect(packageJson.devDependencies).toHaveProperty('ts-jest');
            expect(packageJson.dependencies).toHaveProperty('fast-check');

            // Verify TypeScript includes/excludes are consistent with project structure
            expect(tsconfig.include).toContain('src/**/*');
            expect(tsconfig.exclude).toContain('node_modules');
            expect(tsconfig.exclude).toContain('dist');

            // Verify Jest configuration exists and is properly set up for TypeScript
            const jestConfigContent = fs.readFileSync(jestConfigPath, 'utf8');
            expect(jestConfigContent).toContain('ts-jest');
            expect(jestConfigContent).toContain('testEnvironment: \'node\'');

            // Verify directory structure exists as expected
            const srcDir = path.join(process.cwd(), 'src');
            const distDir = path.join(process.cwd(), 'dist');
            
            expect(fs.existsSync(srcDir)).toBe(true);
            // dist directory might not exist until build is run, so we don't require it

            // Verify essential source directories exist
            const expectedDirs = ['models', 'services', 'repositories', 'cli', 'data'];
            expectedDirs.forEach(dir => {
              const dirPath = path.join(srcDir, dir);
              expect(fs.existsSync(dirPath)).toBe(true);
            });

            // Verify main entry point exists
            const mainEntryPoint = path.join(srcDir, 'index.ts');
            expect(fs.existsSync(mainEntryPoint)).toBe(true);

            // Verify test setup file exists and is referenced in Jest config
            const testSetupPath = path.join(srcDir, 'test-setup.ts');
            expect(fs.existsSync(testSetupPath)).toBe(true);
            expect(jestConfigContent).toContain('test-setup.ts');
          }
        ),
        { numRuns: 1 } // Only need to run once since we're testing actual project structure
      );
    });

    it('should have consistent TypeScript configuration for all source files', () => {
      fc.assert(
        fc.property(
          fc.constant(null),
          () => {
            const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');
            const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));

            // Verify strict mode is enabled for code quality
            expect(tsconfig.compilerOptions.strict).toBe(true);
            expect(tsconfig.compilerOptions.forceConsistentCasingInFileNames).toBe(true);

            // Verify ES2020 target for modern JavaScript features
            expect(tsconfig.compilerOptions.target).toBe('ES2020');
            expect(tsconfig.compilerOptions.lib).toContain('ES2020');

            // Verify CommonJS module system for Node.js compatibility
            expect(tsconfig.compilerOptions.module).toBe('commonjs');
            expect(tsconfig.compilerOptions.esModuleInterop).toBe(true);

            // Verify source maps and declarations are generated
            expect(tsconfig.compilerOptions.sourceMap).toBe(true);
            expect(tsconfig.compilerOptions.declaration).toBe(true);
          }
        ),
        { numRuns: 1 }
      );
    });

    it('should have consistent package.json scripts and dependencies', () => {
      fc.assert(
        fc.property(
          fc.constant(null),
          () => {
            const packageJsonPath = path.join(process.cwd(), 'package.json');
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

            // Verify all required scripts exist
            const requiredScripts = ['build', 'start', 'dev', 'test', 'test:watch', 'test:coverage'];
            requiredScripts.forEach(script => {
              expect(packageJson.scripts).toHaveProperty(script);
            });

            // Verify TypeScript development dependencies
            const requiredDevDeps = ['typescript', '@types/node', '@types/jest', 'jest', 'ts-jest', 'ts-node'];
            requiredDevDeps.forEach(dep => {
              expect(packageJson.devDependencies).toHaveProperty(dep);
            });

            // Verify fast-check is available for property-based testing
            expect(packageJson.dependencies).toHaveProperty('fast-check');

            // Verify project metadata is consistent
            expect(packageJson.keywords).toContain('trichy');
            expect(packageJson.keywords).toContain('temple');
            expect(packageJson.keywords).toContain('guide');
          }
        ),
        { numRuns: 1 }
      );
    });
  });
});