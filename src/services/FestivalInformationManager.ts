import { Temple, CulturalContext } from '../models';
import { TempleTimingManager, TempleTimingInfo } from './TempleTimingManager';
import { CrowdManagementSystem } from './CrowdManagementSystem';

/**
 * Festival period information with enhanced details
 */
export interface FestivalPeriodInfo {
  festivalId: string;
  name: string;
  temples: string[];
  startDate: string;
  endDate: string;
  significance: string;
  culturalImportance: number; // 1-10 scale
  crowdLevel: 'low' | 'medium' | 'high' | 'extreme';
  specialRituals: {
    name: string;
    time: string;
    description: string;
    significance: string;
  }[];
  transportationImpact: {
    routeChanges: string[];
    additionalServices: string[];
    trafficWarnings: string[];
  };
  timingChanges: {
    templeId: string;
    modifiedOpenTime?: string;
    modifiedCloseTime?: string;
    additionalBreaks?: { start: string; end: string; reason: string }[];
  }[];
}

/**
 * Festival calendar with comprehensive information
 */
export interface FestivalCalendar {
  year: number;
  festivals: FestivalPeriodInfo[];
  monthlyHighlights: {
    month: string;
    majorFestivals: string[];
    recommendedVisits: string[];
  }[];
}

/**
 * Festival impact assessment
 */
export interface FestivalImpact {
  templeId: string;
  festivalName: string;
  impactLevel: 'minimal' | 'moderate' | 'significant' | 'major';
  crowdIncrease: number; // percentage increase
  timingChanges: boolean;
  transportationChanges: boolean;
  recommendations: string[];
}

/**
 * Festival Information Manager - Manages festival period information updates
 * Provides enhanced cultural context about spiritual significance and traditional practices during festivals
 */
export class FestivalInformationManager {
  private timingManager: TempleTimingManager;
  private crowdManager: CrowdManagementSystem;
  private festivalData: Map<string, FestivalPeriodInfo> = new Map();
  private festivalCalendar: FestivalCalendar;

  constructor(timingManager: TempleTimingManager, crowdManager: CrowdManagementSystem) {
    this.timingManager = timingManager;
    this.crowdManager = crowdManager;
    this.initializeFestivalData();
    this.festivalCalendar = this.buildFestivalCalendar();
  }

  /**
   * Initialize comprehensive festival data
   */
  private initializeFestivalData(): void {
    // Vaikunta Ekadasi - Srirangam's biggest festival
    this.festivalData.set('vaikunta_ekadasi', {
      festivalId: 'vaikunta_ekadasi',
      name: 'Vaikunta Ekadasi',
      temples: ['srirangam'],
      startDate: '2024-12-21',
      endDate: '2024-12-22',
      significance: 'Gates of heaven (Vaikunta) are believed to open. Devotees who pass through Vaikunta Dwara attain moksha.',
      culturalImportance: 10,
      crowdLevel: 'extreme',
      specialRituals: [
        {
          name: 'Vaikunta Dwara Opening',
          time: '04:00',
          description: 'Special northern gate opens for devotees to pass through',
          significance: 'Symbolizes passage to Vaikunta (heaven)'
        },
        {
          name: 'Gita Ghosha',
          time: '05:00',
          description: 'Recitation of Bhagavad Gita throughout the day',
          significance: 'Spiritual enlightenment and divine knowledge'
        },
        {
          name: 'Sahasranama Parayanam',
          time: '08:00',
          description: 'Continuous chanting of Vishnu Sahasranama',
          significance: 'Invoking 1000 names of Lord Vishnu for blessings'
        },
        {
          name: 'Thiruppavai Recitation',
          time: '18:00',
          description: 'Devotional songs by Andal praising Lord Krishna',
          significance: 'Devotional surrender and divine love'
        }
      ],
      transportationImpact: {
        routeChanges: [
          'Additional bus services from Central Bus Stand',
          'Special shuttle services from Railway Station',
          'Temporary parking arrangements at Srirangam'
        ],
        additionalServices: [
          'Free bus service from major points in city',
          'Extended auto rickshaw services',
          'Volunteer-guided transportation'
        ],
        trafficWarnings: [
          'Heavy traffic expected on Srirangam road',
          'Allow extra 30-45 minutes for travel',
          'Avoid private vehicles if possible'
        ]
      },
      timingChanges: [
        {
          templeId: 'srirangam',
          modifiedOpenTime: '04:00',
          modifiedCloseTime: '23:00',
          additionalBreaks: []
        }
      ]
    });

    // Brahmotsavam - Srirangam's annual festival
    this.festivalData.set('brahmotsavam', {
      festivalId: 'brahmotsavam',
      name: 'Brahmotsavam',
      temples: ['srirangam'],
      startDate: '2024-03-15',
      endDate: '2024-03-25',
      significance: '10-day grand celebration with elaborate processions and rituals celebrating Lord Ranganatha',
      culturalImportance: 9,
      crowdLevel: 'high',
      specialRituals: [
        {
          name: 'Garuda Vahana Seva',
          time: '19:00',
          description: 'Lord Ranganatha taken in procession on Garuda mount',
          significance: 'Divine vehicle of Lord Vishnu, symbolizes speed and devotion'
        },
        {
          name: 'Hanumantha Vahana Seva',
          time: '20:00',
          description: 'Procession on Hanuman mount',
          significance: 'Devotion and strength of Hanuman'
        },
        {
          name: 'Surya Prabha Vahana',
          time: '18:30',
          description: 'Golden chariot procession',
          significance: 'Divine radiance and cosmic energy'
        }
      ],
      transportationImpact: {
        routeChanges: [
          'Procession route closures in evening',
          'Diverted traffic during vahana sevas',
          'Additional parking at outer areas'
        ],
        additionalServices: [
          'Extended bus timings',
          'Special festival passes for devotees'
        ],
        trafficWarnings: [
          'Road closures during processions (18:00-21:00)',
          'Plan alternative routes in evening'
        ]
      },
      timingChanges: [
        {
          templeId: 'srirangam',
          modifiedOpenTime: '05:00',
          modifiedCloseTime: '22:30'
        }
      ]
    });

    // Vinayaka Chaturthi - Rockfort
    this.festivalData.set('vinayaka_chaturthi', {
      festivalId: 'vinayaka_chaturthi',
      name: 'Vinayaka Chaturthi',
      temples: ['rockfort'],
      startDate: '2024-09-07',
      endDate: '2024-09-07',
      significance: 'Birthday celebration of Lord Ganesha, remover of obstacles and patron of arts and sciences',
      culturalImportance: 8,
      crowdLevel: 'high',
      specialRituals: [
        {
          name: 'Ganapathi Homam',
          time: '06:00',
          description: 'Special fire ritual for Lord Ganesha',
          significance: 'Removing obstacles and seeking blessings for new beginnings'
        },
        {
          name: 'Modaka Naivedyam',
          time: '11:00',
          description: 'Offering of 1008 modakas to Lord Ganesha',
          significance: 'Lord Ganesha\'s favorite sweet, symbolizes sweetness of devotion'
        },
        {
          name: 'Cultural Programs',
          time: '18:00',
          description: 'Traditional music and dance performances',
          significance: 'Celebrating Lord Ganesha as patron of arts'
        }
      ],
      transportationImpact: {
        routeChanges: [
          'Increased crowd management near Rockfort',
          'Additional security for step climbing'
        ],
        additionalServices: [
          'Medical assistance stations',
          'Volunteer guides for elderly'
        ],
        trafficWarnings: [
          'Heavy pedestrian traffic on Rockfort road',
          'Parking restrictions near temple base'
        ]
      },
      timingChanges: [
        {
          templeId: 'rockfort',
          modifiedOpenTime: '04:00',
          modifiedCloseTime: '22:00'
        }
      ]
    });

    // Shivaratri - Thiruvanaikaval
    this.festivalData.set('shivaratri', {
      festivalId: 'shivaratri',
      name: 'Maha Shivaratri',
      temples: ['thiruvanaikaval'],
      startDate: '2024-03-08',
      endDate: '2024-03-09',
      significance: 'Great night of Lord Shiva, celebrating the cosmic dance and divine consciousness',
      culturalImportance: 9,
      crowdLevel: 'high',
      specialRituals: [
        {
          name: 'Pradosha Abhishekam',
          time: '18:30',
          description: 'Special abhishekam during pradosha time',
          significance: 'Most auspicious time for Shiva worship'
        },
        {
          name: 'Rudra Parayanam',
          time: '20:00',
          description: 'Continuous chanting of Rudram throughout night',
          significance: 'Invoking the fierce and benevolent aspects of Shiva'
        },
        {
          name: 'Jagaran',
          time: '22:00',
          description: 'Night-long vigil with bhajans and meditation',
          significance: 'Staying awake to honor Lord Shiva\'s cosmic dance'
        }
      ],
      transportationImpact: {
        routeChanges: [
          'Night-long transportation services',
          'Special arrangements for night vigil devotees'
        ],
        additionalServices: [
          'Extended auto rickshaw services till midnight',
          'Special bus services for night return'
        ],
        trafficWarnings: [
          'Heavy traffic expected throughout night',
          'Plan for longer travel times'
        ]
      },
      timingChanges: [
        {
          templeId: 'thiruvanaikaval',
          modifiedOpenTime: '05:00',
          modifiedCloseTime: '24:00'
        }
      ]
    });
  }

  /**
   * Build comprehensive festival calendar
   */
  private buildFestivalCalendar(): FestivalCalendar {
    const festivals = Array.from(this.festivalData.values());
    
    const monthlyHighlights = [
      {
        month: 'January',
        majorFestivals: ['Vaikunta Ekadasi (Dec-Jan)'],
        recommendedVisits: ['Early morning visits to avoid crowds']
      },
      {
        month: 'March',
        majorFestivals: ['Maha Shivaratri', 'Brahmotsavam'],
        recommendedVisits: ['Plan extended stays for festival experiences']
      },
      {
        month: 'September',
        majorFestivals: ['Vinayaka Chaturthi'],
        recommendedVisits: ['Early morning climb to Rockfort recommended']
      }
    ];

    return {
      year: 2024,
      festivals,
      monthlyHighlights
    };
  }

  /**
   * Get festival information for a specific period
   */
  getFestivalInfo(templeId: string, dateRange?: { start: Date; end: Date }): FestivalPeriodInfo[] {
    const festivals = Array.from(this.festivalData.values());
    
    let filteredFestivals = festivals.filter(festival => 
      festival.temples.includes(templeId)
    );

    if (dateRange) {
      filteredFestivals = filteredFestivals.filter(festival => {
        const festivalStart = new Date(festival.startDate);
        const festivalEnd = new Date(festival.endDate);
        
        return (festivalStart >= dateRange.start && festivalStart <= dateRange.end) ||
               (festivalEnd >= dateRange.start && festivalEnd <= dateRange.end) ||
               (festivalStart <= dateRange.start && festivalEnd >= dateRange.end);
      });
    }

    return filteredFestivals;
  }

  /**
   * Get current active festivals
   */
  getCurrentActiveFestivals(currentDate?: Date): FestivalPeriodInfo[] {
    const now = currentDate || new Date();
    const currentDateStr = now.toISOString().split('T')[0];
    
    return Array.from(this.festivalData.values()).filter(festival => {
      return currentDateStr >= festival.startDate && currentDateStr <= festival.endDate;
    });
  }

  /**
   * Get upcoming festivals within specified days
   */
  getUpcomingFestivals(days: number = 30, currentDate?: Date): FestivalPeriodInfo[] {
    const now = currentDate || new Date();
    const futureDate = new Date(now);
    futureDate.setDate(futureDate.getDate() + days);
    
    return Array.from(this.festivalData.values()).filter(festival => {
      const festivalStart = new Date(festival.startDate);
      return festivalStart >= now && festivalStart <= futureDate;
    });
  }

  /**
   * Get festival impact on temple operations
   */
  getFestivalImpact(templeId: string, festivalName: string): FestivalImpact {
    const festival = this.findFestivalByName(festivalName);
    if (!festival || !festival.temples.includes(templeId)) {
      return {
        templeId,
        festivalName,
        impactLevel: 'minimal',
        crowdIncrease: 0,
        timingChanges: false,
        transportationChanges: false,
        recommendations: ['No significant impact expected']
      };
    }

    const crowdIncrease = this.calculateCrowdIncrease(festival.crowdLevel);
    const timingChanges = festival.timingChanges.some(tc => tc.templeId === templeId);
    const transportationChanges = festival.transportationImpact.routeChanges.length > 0;
    const impactLevel = this.assessImpactLevel(festival);

    return {
      templeId,
      festivalName: festival.name,
      impactLevel,
      crowdIncrease,
      timingChanges,
      transportationChanges,
      recommendations: this.getFestivalRecommendations(festival, templeId)
    };
  }

  /**
   * Update transportation and timing information during festivals
   */
  updateFestivalPeriodInfo(festivalId: string, updates: Partial<FestivalPeriodInfo>): void {
    const existingFestival = this.festivalData.get(festivalId);
    if (existingFestival) {
      const updatedFestival = { ...existingFestival, ...updates };
      this.festivalData.set(festivalId, updatedFestival);
      
      // Update timing manager with festival timing changes
      if (updates.timingChanges) {
        this.updateTimingManagerForFestival(updatedFestival);
      }
    }
  }

  /**
   * Get enhanced cultural context during festival periods
   */
  getEnhancedCulturalContext(festivalName: string): {
    spiritualSignificance: string;
    traditionalPractices: string[];
    culturalEtiquette: string[];
    devotionalActivities: string[];
  } {
    const festival = this.findFestivalByName(festivalName);
    if (!festival) {
      return {
        spiritualSignificance: 'Festival information not available',
        traditionalPractices: [],
        culturalEtiquette: [],
        devotionalActivities: []
      };
    }

    return {
      spiritualSignificance: festival.significance,
      traditionalPractices: this.getTraditionalPractices(festival),
      culturalEtiquette: this.getFestivalEtiquette(festival),
      devotionalActivities: festival.specialRituals.map(ritual => 
        `${ritual.name}: ${ritual.description}`
      )
    };
  }

  /**
   * Get festival calendar for the year
   */
  getFestivalCalendar(): FestivalCalendar {
    return this.festivalCalendar;
  }

  /**
   * Find festival by name (case-insensitive, partial match)
   */
  private findFestivalByName(festivalName: string): FestivalPeriodInfo | undefined {
    const normalizedName = festivalName.toLowerCase();
    return Array.from(this.festivalData.values()).find(festival =>
      festival.name.toLowerCase().includes(normalizedName) ||
      festival.festivalId.includes(normalizedName.replace(/\s+/g, '_'))
    );
  }

  /**
   * Calculate crowd increase percentage based on crowd level
   */
  private calculateCrowdIncrease(crowdLevel: 'low' | 'medium' | 'high' | 'extreme'): number {
    const increases = {
      low: 25,
      medium: 50,
      high: 100,
      extreme: 200
    };
    return increases[crowdLevel];
  }

  /**
   * Assess overall impact level of festival
   */
  private assessImpactLevel(festival: FestivalPeriodInfo): 'minimal' | 'moderate' | 'significant' | 'major' {
    if (festival.culturalImportance >= 9 && festival.crowdLevel === 'extreme') {
      return 'major';
    }
    if (festival.culturalImportance >= 8 && festival.crowdLevel === 'high') {
      return 'significant';
    }
    if (festival.crowdLevel === 'medium') {
      return 'moderate';
    }
    return 'minimal';
  }

  /**
   * Get festival-specific recommendations
   */
  private getFestivalRecommendations(festival: FestivalPeriodInfo, templeId: string): string[] {
    const recommendations = [
      `Plan for ${festival.crowdLevel} crowd levels`,
      'Arrive early for better darshan experience',
      'Follow festival-specific dress code and etiquette'
    ];

    if (festival.crowdLevel === 'extreme') {
      recommendations.push('Consider visiting on less crowded days of the festival');
      recommendations.push('Book accommodation in advance if traveling from outside');
    }

    if (festival.transportationImpact.trafficWarnings.length > 0) {
      recommendations.push('Allow extra travel time due to traffic');
      recommendations.push('Use public transportation when possible');
    }

    // Temple-specific recommendations
    if (templeId === 'rockfort' && festival.crowdLevel === 'high') {
      recommendations.push('Be extra careful while climbing steps due to crowds');
    }

    return recommendations;
  }

  /**
   * Get traditional practices for festival
   */
  private getTraditionalPractices(festival: FestivalPeriodInfo): string[] {
    const practices = [
      'Observe fasting as per tradition',
      'Participate in community prayers and bhajans',
      'Offer flowers and fruits to deity'
    ];

    if (festival.festivalId === 'vaikunta_ekadasi') {
      practices.push('Pass through Vaikunta Dwara for spiritual merit');
      practices.push('Recite Vishnu Sahasranama');
    } else if (festival.festivalId === 'shivaratri') {
      practices.push('Stay awake throughout the night in devotion');
      practices.push('Offer bilva leaves to Lord Shiva');
    } else if (festival.festivalId === 'vinayaka_chaturthi') {
      practices.push('Offer modakas and coconuts to Lord Ganesha');
      practices.push('Seek blessings for new ventures');
    }

    return practices;
  }

  /**
   * Get festival-specific etiquette
   */
  private getFestivalEtiquette(festival: FestivalPeriodInfo): string[] {
    const etiquette = [
      'Maintain patience during crowded conditions',
      'Respect queue systems and temple staff instructions',
      'Keep noise levels appropriate for sacred environment',
      'Help elderly and children during crowded times'
    ];

    if (festival.crowdLevel === 'extreme') {
      etiquette.push('Avoid bringing large bags or unnecessary items');
      etiquette.push('Stay hydrated and take breaks when needed');
    }

    return etiquette;
  }

  /**
   * Update timing manager with festival timing changes
   */
  private updateTimingManagerForFestival(festival: FestivalPeriodInfo): void {
    festival.timingChanges.forEach(change => {
      const currentTiming = this.timingManager.getTempleTimingInfo(change.templeId);
      if (currentTiming) {
        const updatedTiming: TempleTimingInfo = {
          ...currentTiming,
          dailySchedule: {
            ...currentTiming.dailySchedule,
            openTime: change.modifiedOpenTime || currentTiming.dailySchedule.openTime,
            closeTime: change.modifiedCloseTime || currentTiming.dailySchedule.closeTime,
            breaks: change.additionalBreaks ? 
              [...currentTiming.dailySchedule.breaks, ...change.additionalBreaks] :
              currentTiming.dailySchedule.breaks
          }
        };
        this.timingManager.updateTempleTimings(change.templeId, updatedTiming);
      }
    });
  }

  /**
   * Add new festival to the system
   */
  addFestival(festival: FestivalPeriodInfo): void {
    this.festivalData.set(festival.festivalId, festival);
    this.festivalCalendar = this.buildFestivalCalendar();
  }

  /**
   * Get all festivals data
   */
  getAllFestivals(): Map<string, FestivalPeriodInfo> {
    return new Map(this.festivalData);
  }
}