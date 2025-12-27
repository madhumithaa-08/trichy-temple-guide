import { Temple } from '../models';
import { TempleTimingManager, TempleTimingInfo } from './TempleTimingManager';

/**
 * Crowd level prediction and information
 */
export interface CrowdPrediction {
  templeId: string;
  timeSlot: string;
  crowdLevel: 'low' | 'medium' | 'high' | 'extreme';
  factors: string[];
  recommendations: string[];
  waitTime: number; // estimated wait time in minutes
}

/**
 * Peak time warning information
 */
export interface PeakTimeWarning {
  templeId: string;
  peakPeriods: {
    startTime: string;
    endTime: string;
    reason: string;
    crowdLevel: 'high' | 'extreme';
    alternativeTimes: string[];
  }[];
  avoidanceStrategies: string[];
}

/**
 * Crowd management recommendation
 */
export interface CrowdManagementRecommendation {
  templeId: string;
  currentCrowdLevel: 'low' | 'medium' | 'high' | 'extreme';
  recommendedAction: 'visit_now' | 'wait' | 'visit_later' | 'avoid_today';
  alternativeTemples: string[];
  bestAlternativeTime: string;
  crowdAvoidanceTips: string[];
}

/**
 * Crowd Management System - Manages crowd information and provides peak time warnings
 * Provides crowd level predictions and suggests crowd avoidance strategies
 */
export class CrowdManagementSystem {
  private timingManager: TempleTimingManager;
  private crowdPatterns: Map<string, Map<string, 'low' | 'medium' | 'high' | 'extreme'>> = new Map();
  private festivalCrowdMultipliers: Map<string, number> = new Map();

  constructor(timingManager: TempleTimingManager) {
    this.timingManager = timingManager;
    this.initializeCrowdPatterns();
    this.initializeFestivalMultipliers();
  }

  /**
   * Initialize crowd patterns for different temples and time slots
   */
  private initializeCrowdPatterns(): void {
    // Srirangam crowd patterns
    const srirangamPattern = new Map([
      ['05:00-06:00', 'low'],
      ['06:00-07:00', 'low'],
      ['07:00-08:00', 'medium'],
      ['08:00-09:00', 'medium'],
      ['09:00-10:00', 'high'],
      ['10:00-11:00', 'high'],
      ['11:00-12:00', 'medium'],
      ['16:00-17:00', 'medium'],
      ['17:00-18:00', 'high'],
      ['18:00-19:00', 'high'],
      ['19:00-20:00', 'extreme'],
      ['20:00-21:00', 'medium']
    ] as [string, 'low' | 'medium' | 'high' | 'extreme'][]);
    this.crowdPatterns.set('srirangam', srirangamPattern);

    // Rockfort crowd patterns
    const rockfortPattern = new Map([
      ['05:30-06:30', 'low'],
      ['06:30-07:30', 'medium'],
      ['07:30-08:30', 'medium'],
      ['08:30-10:00', 'high'],
      ['10:00-16:00', 'medium'],
      ['16:00-17:00', 'medium'],
      ['17:00-18:00', 'high'],
      ['18:00-19:00', 'high'],
      ['19:00-20:00', 'extreme']
    ] as [string, 'low' | 'medium' | 'high' | 'extreme'][]);
    this.crowdPatterns.set('rockfort', rockfortPattern);

    // Thiruvanaikaval crowd patterns
    const thiruvanaikavalPattern = new Map([
      ['06:00-07:00', 'low'],
      ['07:00-08:00', 'medium'],
      ['08:00-09:00', 'medium'],
      ['09:00-10:00', 'high'],
      ['10:00-11:00', 'medium'],
      ['16:00-17:00', 'low'],
      ['17:00-18:00', 'medium'],
      ['18:00-19:00', 'high'],
      ['19:00-20:00', 'high']
    ] as [string, 'low' | 'medium' | 'high' | 'extreme'][]);
    this.crowdPatterns.set('thiruvanaikaval', thiruvanaikavalPattern);
  }

  /**
   * Initialize festival crowd multipliers
   */
  private initializeFestivalMultipliers(): void {
    this.festivalCrowdMultipliers.set('vaikunta_ekadasi', 3.0);
    this.festivalCrowdMultipliers.set('brahmotsavam', 2.5);
    this.festivalCrowdMultipliers.set('vinayaka_chaturthi', 2.0);
    this.festivalCrowdMultipliers.set('shivaratri', 2.5);
    this.festivalCrowdMultipliers.set('pradosham', 1.5);
    this.festivalCrowdMultipliers.set('sankashti_chaturthi', 1.8);
  }

  /**
   * Get crowd prediction for a temple at a specific time
   */
  getCrowdPrediction(templeId: string, targetTime: string, festivalName?: string): CrowdPrediction {
    const baseCrowdLevel = this.getBaseCrowdLevel(templeId, targetTime);
    const adjustedCrowdLevel = this.adjustForFestival(baseCrowdLevel, festivalName);
    const factors = this.getCrowdFactors(templeId, targetTime, festivalName);
    const recommendations = this.getCrowdRecommendations(adjustedCrowdLevel, templeId);
    const waitTime = this.estimateWaitTime(adjustedCrowdLevel, templeId);

    return {
      templeId,
      timeSlot: targetTime,
      crowdLevel: adjustedCrowdLevel,
      factors,
      recommendations,
      waitTime
    };
  }

  /**
   * Get peak time warnings for a temple
   */
  getPeakTimeWarnings(templeId: string): PeakTimeWarning {
    const peakPeriods = this.identifyPeakPeriods(templeId);
    const avoidanceStrategies = this.getAvoidanceStrategies(templeId);

    return {
      templeId,
      peakPeriods,
      avoidanceStrategies
    };
  }

  /**
   * Get crowd management recommendation for current time
   */
  getCrowdManagementRecommendation(templeId: string, currentTime?: Date): CrowdManagementRecommendation {
    const now = currentTime || new Date();
    const currentTimeStr = this.formatTime(now);
    
    const currentCrowdLevel = this.getBaseCrowdLevel(templeId, currentTimeStr);
    const recommendedAction = this.getRecommendedAction(currentCrowdLevel);
    const alternativeTemples = this.getAlternativeTemples(templeId, currentCrowdLevel);
    const bestAlternativeTime = this.getBestAlternativeTime(templeId, currentTimeStr);
    const crowdAvoidanceTips = this.getCrowdAvoidanceTips(templeId, currentCrowdLevel);

    return {
      templeId,
      currentCrowdLevel,
      recommendedAction,
      alternativeTemples,
      bestAlternativeTime,
      crowdAvoidanceTips
    };
  }

  /**
   * Get base crowd level for a temple at specific time
   */
  private getBaseCrowdLevel(templeId: string, timeStr: string): 'low' | 'medium' | 'high' | 'extreme' {
    const pattern = this.crowdPatterns.get(templeId);
    if (!pattern) return 'medium';

    // Find matching time slot
    for (const [timeSlot, crowdLevel] of pattern) {
      const [startTime, endTime] = timeSlot.split('-');
      if (timeStr >= startTime && timeStr <= endTime) {
        return crowdLevel;
      }
    }

    // Default to medium if no specific pattern found
    return 'medium';
  }

  /**
   * Adjust crowd level for festivals
   */
  private adjustForFestival(baseCrowdLevel: 'low' | 'medium' | 'high' | 'extreme', festivalName?: string): 'low' | 'medium' | 'high' | 'extreme' {
    if (!festivalName) return baseCrowdLevel;

    const multiplier = this.festivalCrowdMultipliers.get(festivalName.toLowerCase().replace(/\s+/g, '_')) || 1.0;
    
    const crowdLevels = ['low', 'medium', 'high', 'extreme'];
    const currentIndex = crowdLevels.indexOf(baseCrowdLevel);
    const adjustedIndex = Math.min(crowdLevels.length - 1, Math.floor(currentIndex * multiplier));
    
    return crowdLevels[adjustedIndex] as 'low' | 'medium' | 'high' | 'extreme';
  }

  /**
   * Get factors contributing to crowd levels
   */
  private getCrowdFactors(templeId: string, timeStr: string, festivalName?: string): string[] {
    const factors: string[] = [];
    
    // Time-based factors
    const hour = parseInt(timeStr.split(':')[0]);
    if (hour >= 6 && hour <= 8) {
      factors.push('Morning prayer time');
    }
    if (hour >= 18 && hour <= 20) {
      factors.push('Evening aarti time');
    }
    if (hour >= 9 && hour <= 11) {
      factors.push('Peak visiting hours');
    }

    // Temple-specific factors
    if (templeId === 'srirangam') {
      factors.push('Major pilgrimage destination');
      if (hour >= 19 && hour <= 20) {
        factors.push('Popular evening darshan time');
      }
    }
    
    if (templeId === 'rockfort') {
      factors.push('Tourist attraction with city view');
      if (hour >= 17 && hour <= 19) {
        factors.push('Sunset viewing time');
      }
    }

    // Festival factors
    if (festivalName) {
      factors.push(`${festivalName} festival period`);
      factors.push('Special rituals and celebrations');
    }

    // Weekend factors (simplified - in real implementation would check actual day)
    factors.push('Weekend increased footfall');

    return factors;
  }

  /**
   * Get crowd-specific recommendations
   */
  private getCrowdRecommendations(crowdLevel: 'low' | 'medium' | 'high' | 'extreme', templeId: string): string[] {
    const recommendations: string[] = [];

    switch (crowdLevel) {
      case 'low':
        recommendations.push('Perfect time for peaceful darshan');
        recommendations.push('Good opportunity for photography');
        recommendations.push('Ideal for first-time visitors');
        break;
      
      case 'medium':
        recommendations.push('Moderate crowds, comfortable visit');
        recommendations.push('Allow extra 15-20 minutes for darshan');
        recommendations.push('Follow queue system');
        break;
      
      case 'high':
        recommendations.push('Expect significant crowds');
        recommendations.push('Allow 30-45 minutes for darshan');
        recommendations.push('Keep belongings secure');
        recommendations.push('Stay hydrated and patient');
        break;
      
      case 'extreme':
        recommendations.push('Very heavy crowds expected');
        recommendations.push('Consider visiting at alternative time');
        recommendations.push('Allow 1-2 hours for complete visit');
        recommendations.push('Follow all safety instructions');
        recommendations.push('Elderly and children need extra care');
        break;
    }

    // Temple-specific recommendations
    if (templeId === 'rockfort' && (crowdLevel === 'high' || crowdLevel === 'extreme')) {
      recommendations.push('Be extra careful on steps due to crowds');
      recommendations.push('Consider using handrails');
    }

    return recommendations;
  }

  /**
   * Estimate wait time based on crowd level
   */
  private estimateWaitTime(crowdLevel: 'low' | 'medium' | 'high' | 'extreme', templeId: string): number {
    const baseWaitTimes = {
      low: 5,
      medium: 15,
      high: 30,
      extreme: 60
    };

    let waitTime = baseWaitTimes[crowdLevel];

    // Adjust for temple-specific factors
    if (templeId === 'srirangam') {
      waitTime *= 1.2; // Larger temple, longer queues
    } else if (templeId === 'rockfort') {
      waitTime *= 1.5; // Steps create bottleneck
    }

    return Math.round(waitTime);
  }

  /**
   * Identify peak periods for a temple
   */
  private identifyPeakPeriods(templeId: string): PeakTimeWarning['peakPeriods'] {
    const pattern = this.crowdPatterns.get(templeId);
    if (!pattern) return [];

    const peakPeriods: PeakTimeWarning['peakPeriods'] = [];

    for (const [timeSlot, crowdLevel] of pattern) {
      if (crowdLevel === 'high' || crowdLevel === 'extreme') {
        const [startTime, endTime] = timeSlot.split('-');
        const reason = this.getPeakReason(templeId, timeSlot);
        const alternativeTimes = this.getAlternativeTimesForPeak(templeId, timeSlot);

        peakPeriods.push({
          startTime,
          endTime,
          reason,
          crowdLevel,
          alternativeTimes
        });
      }
    }

    return peakPeriods;
  }

  /**
   * Get reason for peak crowd during specific time
   */
  private getPeakReason(templeId: string, timeSlot: string): string {
    const [startTime] = timeSlot.split('-');
    const hour = parseInt(startTime.split(':')[0]);

    if (hour >= 18 && hour <= 20) {
      return 'Evening aarti and prayers';
    }
    if (hour >= 9 && hour <= 11) {
      return 'Peak morning visiting hours';
    }
    if (templeId === 'rockfort' && hour >= 17) {
      return 'Sunset viewing and evening prayers';
    }

    return 'High visitor activity period';
  }

  /**
   * Get alternative times to avoid peak crowds
   */
  private getAlternativeTimesForPeak(templeId: string, peakTimeSlot: string): string[] {
    const pattern = this.crowdPatterns.get(templeId);
    if (!pattern) return [];

    const alternatives: string[] = [];

    for (const [timeSlot, crowdLevel] of pattern) {
      if (crowdLevel === 'low' || crowdLevel === 'medium') {
        alternatives.push(timeSlot);
      }
    }

    return alternatives.slice(0, 3); // Return top 3 alternatives
  }

  /**
   * Get crowd avoidance strategies
   */
  private getAvoidanceStrategies(templeId: string): string[] {
    const strategies = [
      'Visit during early morning hours (6:00-8:00 AM)',
      'Avoid weekend evenings and festival days',
      'Use weekday mornings for peaceful visits',
      'Check temple timing for break periods to plan accordingly'
    ];

    if (templeId === 'srirangam') {
      strategies.push('Enter through less crowded gates during peak times');
      strategies.push('Visit individual shrines during off-peak hours');
    }

    if (templeId === 'rockfort') {
      strategies.push('Climb early morning to avoid heat and crowds');
      strategies.push('Use alternative routes if available during peak times');
    }

    return strategies;
  }

  /**
   * Get recommended action based on crowd level
   */
  private getRecommendedAction(crowdLevel: 'low' | 'medium' | 'high' | 'extreme'): 'visit_now' | 'wait' | 'visit_later' | 'avoid_today' {
    switch (crowdLevel) {
      case 'low':
      case 'medium':
        return 'visit_now';
      case 'high':
        return 'wait';
      case 'extreme':
        return 'visit_later';
      default:
        return 'visit_now';
    }
  }

  /**
   * Get alternative temples with lower crowd levels
   */
  private getAlternativeTemples(currentTempleId: string, currentCrowdLevel: 'low' | 'medium' | 'high' | 'extreme'): string[] {
    if (currentCrowdLevel === 'low' || currentCrowdLevel === 'medium') {
      return []; // No alternatives needed
    }

    const allTemples = ['srirangam', 'rockfort', 'thiruvanaikaval'];
    const alternatives: string[] = [];

    for (const templeId of allTemples) {
      if (templeId !== currentTempleId) {
        const crowdLevel = this.getBaseCrowdLevel(templeId, this.formatTime(new Date()));
        if (crowdLevel === 'low' || crowdLevel === 'medium') {
          alternatives.push(templeId);
        }
      }
    }

    return alternatives;
  }

  /**
   * Get best alternative time for visiting
   */
  private getBestAlternativeTime(templeId: string, currentTime: string): string {
    const pattern = this.crowdPatterns.get(templeId);
    if (!pattern) return 'Early morning (6:00-8:00 AM)';

    // Find the next low crowd period
    for (const [timeSlot, crowdLevel] of pattern) {
      const [startTime] = timeSlot.split('-');
      if (startTime > currentTime && crowdLevel === 'low') {
        return timeSlot;
      }
    }

    // If no low crowd period found today, suggest early morning
    return 'Early morning tomorrow (6:00-8:00 AM)';
  }

  /**
   * Get crowd avoidance tips
   */
  private getCrowdAvoidanceTips(templeId: string, crowdLevel: 'low' | 'medium' | 'high' | 'extreme'): string[] {
    const tips = [
      'Carry minimal belongings',
      'Stay hydrated',
      'Follow temple staff instructions',
      'Be patient and respectful'
    ];

    if (crowdLevel === 'high' || crowdLevel === 'extreme') {
      tips.push('Keep children close');
      tips.push('Avoid pushing in queues');
      tips.push('Use designated entry and exit points');
    }

    if (templeId === 'rockfort') {
      tips.push('Hold handrails while climbing');
      tips.push('Take breaks if needed during climb');
    }

    return tips;
  }

  /**
   * Format Date object to HH:MM string
   */
  private formatTime(date: Date): string {
    return date.toTimeString().slice(0, 5);
  }

  /**
   * Update crowd patterns for a temple
   */
  updateCrowdPattern(templeId: string, timeSlot: string, crowdLevel: 'low' | 'medium' | 'high' | 'extreme'): void {
    if (!this.crowdPatterns.has(templeId)) {
      this.crowdPatterns.set(templeId, new Map());
    }
    this.crowdPatterns.get(templeId)!.set(timeSlot, crowdLevel);
  }

  /**
   * Get all crowd patterns
   */
  getAllCrowdPatterns(): Map<string, Map<string, 'low' | 'medium' | 'high' | 'extreme'>> {
    return new Map(this.crowdPatterns);
  }
}