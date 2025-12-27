/**
 * CLI Argument Processing
 * Handles command-line arguments, options, and different application modes
 */

import * as path from 'path';
import { AppConfig } from '../config/AppConfig';

/**
 * CLI command interface
 */
export interface CLICommand {
  name: string;
  description: string;
  options: CLIOption[];
  examples: string[];
}

/**
 * CLI option interface
 */
export interface CLIOption {
  short?: string;
  long: string;
  description: string;
  type: 'string' | 'number' | 'boolean';
  required?: boolean;
  defaultValue?: any;
}

/**
 * Parsed CLI arguments
 */
export interface ParsedArgs {
  command?: string;
  options: Record<string, any>;
  positional: string[];
  help: boolean;
  version: boolean;
}

/**
 * Application modes
 */
export enum AppMode {
  INTERACTIVE = 'interactive',
  COMMAND = 'command',
  BATCH = 'batch',
  HELP = 'help',
  VERSION = 'version'
}

/**
 * CLI argument processor
 */
export class ArgumentProcessor {
  private commands: Map<string, CLICommand> = new Map();
  private globalOptions: CLIOption[] = [];

  constructor() {
    this.initializeCommands();
    this.initializeGlobalOptions();
  }

  /**
   * Initialize available commands
   */
  private initializeCommands(): void {
    const commands: CLICommand[] = [
      {
        name: 'search',
        description: 'Search for temples by name, deity, or location',
        options: [
          {
            short: 'q',
            long: 'query',
            description: 'Search query',
            type: 'string',
            required: true
          },
          {
            short: 'l',
            long: 'language',
            description: 'Search language (english, tamil, both)',
            type: 'string',
            defaultValue: 'both'
          },
          {
            short: 'n',
            long: 'max-results',
            description: 'Maximum number of results',
            type: 'number',
            defaultValue: 10
          }
        ],
        examples: [
          'temple-guide search --query "Srirangam"',
          'temple-guide search -q "Rockfort" -l english -n 5'
        ]
      },
      {
        name: 'recommend',
        description: 'Get personalized temple recommendations',
        options: [
          {
            short: 't',
            long: 'time',
            description: 'Available time in hours',
            type: 'number',
            defaultValue: 4
          },
          {
            short: 'i',
            long: 'interests',
            description: 'Comma-separated interests (spiritual,architectural,historical,cultural)',
            type: 'string',
            defaultValue: 'spiritual,cultural'
          },
          {
            long: 'accessibility',
            description: 'Enable accessibility filtering',
            type: 'boolean',
            defaultValue: false
          }
        ],
        examples: [
          'temple-guide recommend --time 6 --interests "spiritual,architectural"',
          'temple-guide recommend -t 3 --accessibility'
        ]
      },
      {
        name: 'temple',
        description: 'Get detailed information about a specific temple',
        options: [
          {
            short: 'i',
            long: 'id',
            description: 'Temple ID or name',
            type: 'string',
            required: true
          },
          {
            long: 'include-cultural',
            description: 'Include cultural context information',
            type: 'boolean',
            defaultValue: true
          }
        ],
        examples: [
          'temple-guide temple --id "srirangam"',
          'temple-guide temple -i "rockfort" --include-cultural'
        ]
      },
      {
        name: 'analyze-image',
        description: 'Analyze temple image for cultural information',
        options: [
          {
            short: 'f',
            long: 'file',
            description: 'Image file path',
            type: 'string',
            required: true
          },
          {
            long: 'extract-text',
            description: 'Extract Tamil text from image',
            type: 'boolean',
            defaultValue: true
          },
          {
            long: 'identify-temple',
            description: 'Attempt to identify temple from image',
            type: 'boolean',
            defaultValue: true
          }
        ],
        examples: [
          'temple-guide analyze-image --file "/path/to/temple.jpg"',
          'temple-guide analyze-image -f "temple.png" --extract-text --identify-temple'
        ]
      },
      {
        name: 'route',
        description: 'Plan optimal temple visiting route',
        options: [
          {
            short: 't',
            long: 'temples',
            description: 'Comma-separated temple IDs',
            type: 'string',
            required: true
          },
          {
            long: 'avoid-crowds',
            description: 'Avoid crowded times',
            type: 'boolean',
            defaultValue: true
          },
          {
            long: 'time-of-day',
            description: 'Preferred time (morning, afternoon, evening)',
            type: 'string',
            defaultValue: 'morning'
          }
        ],
        examples: [
          'temple-guide route --temples "srirangam,rockfort,samayapuram"',
          'temple-guide route -t "temple1,temple2" --avoid-crowds --time-of-day evening'
        ]
      },
      {
        name: 'cultural',
        description: 'Get cultural explanation for terms',
        options: [
          {
            short: 't',
            long: 'term',
            description: 'Cultural term to explain',
            type: 'string',
            required: true
          },
          {
            short: 'l',
            long: 'language',
            description: 'Term language (english, tamil)',
            type: 'string',
            defaultValue: 'both'
          }
        ],
        examples: [
          'temple-guide cultural --term "gopuram"',
          'temple-guide cultural -t "prasadam" -l english'
        ]
      }
    ];

    commands.forEach(cmd => {
      this.commands.set(cmd.name, cmd);
    });
  }

  /**
   * Initialize global options
   */
  private initializeGlobalOptions(): void {
    this.globalOptions = [
      {
        short: 'h',
        long: 'help',
        description: 'Show help information',
        type: 'boolean'
      },
      {
        short: 'v',
        long: 'version',
        description: 'Show version information',
        type: 'boolean'
      },
      {
        short: 'c',
        long: 'config',
        description: 'Configuration file path',
        type: 'string'
      },
      {
        long: 'log-level',
        description: 'Logging level (debug, info, warn, error)',
        type: 'string',
        defaultValue: 'info'
      },
      {
        long: 'no-colors',
        description: 'Disable colored output',
        type: 'boolean',
        defaultValue: false
      },
      {
        long: 'batch',
        description: 'Run in batch mode (non-interactive)',
        type: 'boolean',
        defaultValue: false
      }
    ];
  }

  /**
   * Parse command-line arguments
   */
  public parseArgs(args: string[]): ParsedArgs {
    const result: ParsedArgs = {
      options: {},
      positional: [],
      help: false,
      version: false
    };

    let i = 0;
    while (i < args.length) {
      const arg = args[i];

      if (arg.startsWith('--')) {
        // Long option
        const [optionName, optionValue] = arg.substring(2).split('=');
        const option = this.findOption(optionName);
        
        if (option) {
          if (option.type === 'boolean') {
            result.options[optionName] = true;
          } else if (optionValue !== undefined) {
            result.options[optionName] = this.parseOptionValue(optionValue, option.type);
          } else if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
            i++;
            result.options[optionName] = this.parseOptionValue(args[i], option.type);
          } else {
            throw new Error(`Option --${optionName} requires a value`);
          }
        } else {
          throw new Error(`Unknown option: --${optionName}`);
        }
      } else if (arg.startsWith('-') && arg.length > 1) {
        // Short option(s)
        const shortOptions = arg.substring(1);
        
        for (let j = 0; j < shortOptions.length; j++) {
          const shortOption = shortOptions[j];
          const option = this.findOptionByShort(shortOption);
          
          if (option) {
            if (option.type === 'boolean') {
              result.options[option.long] = true;
            } else if (j === shortOptions.length - 1) {
              // Last short option can have a value
              if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
                i++;
                result.options[option.long] = this.parseOptionValue(args[i], option.type);
              } else {
                throw new Error(`Option -${shortOption} requires a value`);
              }
            } else {
              throw new Error(`Option -${shortOption} requires a value and cannot be combined`);
            }
          } else {
            throw new Error(`Unknown option: -${shortOption}`);
          }
        }
      } else {
        // Positional argument or command
        if (!result.command && this.commands.has(arg)) {
          result.command = arg;
        } else {
          result.positional.push(arg);
        }
      }

      i++;
    }

    // Set help and version flags
    result.help = result.options.help || false;
    result.version = result.options.version || false;

    // Apply default values
    this.applyDefaults(result);

    return result;
  }

  /**
   * Determine application mode from parsed arguments
   */
  public determineMode(parsedArgs: ParsedArgs): AppMode {
    if (parsedArgs.help) {
      return AppMode.HELP;
    }
    
    if (parsedArgs.version) {
      return AppMode.VERSION;
    }
    
    if (parsedArgs.options.batch || parsedArgs.command) {
      return parsedArgs.command ? AppMode.COMMAND : AppMode.BATCH;
    }
    
    return AppMode.INTERACTIVE;
  }

  /**
   * Generate help text
   */
  public generateHelp(config: AppConfig): string {
    let help = `${config.name} v${config.version}\n`;
    help += `${config.description}\n\n`;
    
    help += 'USAGE:\n';
    help += '  temple-guide [COMMAND] [OPTIONS]\n';
    help += '  temple-guide [OPTIONS]  # Interactive mode\n\n';
    
    help += 'COMMANDS:\n';
    this.commands.forEach((command, name) => {
      help += `  ${name.padEnd(15)} ${command.description}\n`;
    });
    
    help += '\nGLOBAL OPTIONS:\n';
    this.globalOptions.forEach(option => {
      const shortOpt = option.short ? `-${option.short}, ` : '    ';
      const longOpt = `--${option.long}`;
      help += `  ${shortOpt}${longOpt.padEnd(20)} ${option.description}\n`;
    });
    
    help += '\nEXAMPLES:\n';
    help += '  temple-guide                                    # Start interactive mode\n';
    help += '  temple-guide search --query "Srirangam"         # Search for temples\n';
    help += '  temple-guide recommend --time 6                 # Get recommendations\n';
    help += '  temple-guide temple --id "rockfort"             # Get temple details\n';
    help += '  temple-guide analyze-image --file temple.jpg    # Analyze temple image\n';
    
    help += '\nFor command-specific help, use: temple-guide COMMAND --help\n';
    
    return help;
  }

  /**
   * Generate command-specific help
   */
  public generateCommandHelp(commandName: string): string {
    const command = this.commands.get(commandName);
    if (!command) {
      return `Unknown command: ${commandName}`;
    }
    
    let help = `${command.name} - ${command.description}\n\n`;
    
    help += 'USAGE:\n';
    help += `  temple-guide ${commandName} [OPTIONS]\n\n`;
    
    if (command.options.length > 0) {
      help += 'OPTIONS:\n';
      command.options.forEach(option => {
        const shortOpt = option.short ? `-${option.short}, ` : '    ';
        const longOpt = `--${option.long}`;
        const required = option.required ? ' (required)' : '';
        const defaultVal = option.defaultValue !== undefined ? ` (default: ${option.defaultValue})` : '';
        help += `  ${shortOpt}${longOpt.padEnd(20)} ${option.description}${required}${defaultVal}\n`;
      });
      help += '\n';
    }
    
    if (command.examples.length > 0) {
      help += 'EXAMPLES:\n';
      command.examples.forEach(example => {
        help += `  ${example}\n`;
      });
    }
    
    return help;
  }

  /**
   * Validate parsed arguments against command requirements
   */
  public validateArgs(parsedArgs: ParsedArgs): string[] {
    const errors: string[] = [];
    
    // Skip validation if help is requested
    if (parsedArgs.help) {
      return errors;
    }
    
    if (parsedArgs.command) {
      const command = this.commands.get(parsedArgs.command);
      if (command) {
        // Check required options
        command.options.forEach(option => {
          if (option.required && !(option.long in parsedArgs.options)) {
            errors.push(`Required option --${option.long} is missing for command ${parsedArgs.command}`);
          }
        });
      }
    }
    
    return errors;
  }

  /**
   * Find option by long name
   */
  private findOption(name: string): CLIOption | undefined {
    // Check global options first
    let option = this.globalOptions.find(opt => opt.long === name);
    if (option) return option;
    
    // Check command-specific options
    for (const command of this.commands.values()) {
      option = command.options.find(opt => opt.long === name);
      if (option) return option;
    }
    
    return undefined;
  }

  /**
   * Find option by short name
   */
  private findOptionByShort(short: string): CLIOption | undefined {
    // Check global options first
    let option = this.globalOptions.find(opt => opt.short === short);
    if (option) return option;
    
    // Check command-specific options
    for (const command of this.commands.values()) {
      option = command.options.find(opt => opt.short === short);
      if (option) return option;
    }
    
    return undefined;
  }

  /**
   * Parse option value according to type
   */
  private parseOptionValue(value: string, type: 'string' | 'number' | 'boolean'): any {
    switch (type) {
      case 'string':
        return value;
      case 'number':
        const num = parseFloat(value);
        if (isNaN(num)) {
          throw new Error(`Invalid number value: ${value}`);
        }
        return num;
      case 'boolean':
        return value.toLowerCase() === 'true' || value === '1';
      default:
        return value;
    }
  }

  /**
   * Apply default values to parsed arguments
   */
  private applyDefaults(parsedArgs: ParsedArgs): void {
    // Apply global defaults
    this.globalOptions.forEach(option => {
      if (option.defaultValue !== undefined && !(option.long in parsedArgs.options)) {
        parsedArgs.options[option.long] = option.defaultValue;
      }
    });
    
    // Apply command-specific defaults
    if (parsedArgs.command) {
      const command = this.commands.get(parsedArgs.command);
      if (command) {
        command.options.forEach(option => {
          if (option.defaultValue !== undefined && !(option.long in parsedArgs.options)) {
            parsedArgs.options[option.long] = option.defaultValue;
          }
        });
      }
    }
  }
}