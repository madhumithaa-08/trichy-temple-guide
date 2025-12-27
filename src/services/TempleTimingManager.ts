import { Temple } from '../models';

/**
 * Detailed temple timing information
 */
export interface TempleTimingInfo {
  templeId: string;
  templeName: string;
  dailySchedule: {
    openTime: string;
    closeTime: string;
    breaks: { start: string; end: string; reason: string }[];
  };
  ritualTimings: {
    name: string;
    time: string;
    duration: number; // minutes
    significance: string;
    crowdLevel: 'low' | 'medium' | 'high';
  }[];
  specialTimings: {
    occasion: string;
    modifiedSchedule: {
      openTime: string;
      closeTime: string;
      specialRituals: string[];
    };
  }[];
  bestVisitTimes: {
    time: string;
    reason: string;
    crowdLevel: 'low' | 'medium' | 'high';
  }[];
}

/**
 * Current temple status
 */
export interface TempleStatus {
  isOpen: boolean;
  nextEvent: {
    type: 'opening' | 'closing' | 'ritual' | 'break_start' | 'break_end';
    time: string;
    name: string;
  } | null;
  currentActivity: string;
  crowdLevel: 'low' | 'medium' | 'high' | 'extreme';
}

/**
 * Temple Timing Manager - Manages temple timing system with daily schedules and ritual times
 * Provides comprehensive timing information including daily schedules, special ritual timings, and closure periods
 */
export class TempleTimingManager {
  private timingData: Map<string, TempleTimingInfo> = new Map();

  constructor() {
    this.initializeTimingData();
  }

  /**
   * Initialize timing data for all temples
   */
  private initializeTimingData(): void {
    // Srirangam Temple timing data
    this.timingData.set('srirangam', {
      templeId: 'srirangam',
      templeName: 'Srirangam Temple',
      dailySchedule: {
        openTime: '06:00',
        closeTime: '21:00',
        breaks: [
          { start: '12:00', end: '16:00', reason: 'Afternoon rest period for deity' }
        ]
      },
      ritualTimings: [
        {
          name: 'Suprabhatam',
          time: '06:00',
          duration: 30,
          significance: 'Morning awakening prayers to Lord Ranganatha',
          crowdLevel: 'low'
        },
        {
          name: 'Abhishekam',
          time: '06:30',
          duration: 45,
          significance: 'Sacred bathing ceremony of the deity',
          crowdLevel: 'medium'
        },
        {
          name: 'Sahasranama Parayanam',
          time: '08:00',
          duration: 60,
          significance: 'Chanting of 1000 names of Lord Vishnu',
          crowdLevel: 'medium'
        },
        {
          name: 'Uchikala Puja',
          time: '11:30',
          duration: 30,
          significance: 'Midday worship before rest period',
          crowdLevel: 'low'
        },
        {
          name: 'Sayarakshai',
          time: '16:00',
          duration: 30,
          significance: 'Evening awakening after rest',
          crowdLevel: 'medium'
        },
        {
          name: 'Sandhya Aarti',
          time: '18:30',
          duration: 45,
          significance: 'Evening prayers with lamps',
          crowdLevel: 'high'
        },
        {
          name: 'Ekanta Seva',
          time: '20:30',
          duration: 30,
          significance: 'Final prayers before temple closure',
          crowdLevel: 'medium'
        }
      ],
      specialTimings: [
        {
          occasion: 'Vaikunta Ekadasi',
          modifiedSchedule: {
            openTime: '04:00',
            closeTime: '23:00',
            specialRituals: ['Vaikunta Dwara opening', 'Special abhishekam', 'Continuous bhajans']
          }
        },
        {
          occasion: 'Brahmotsavam',
          modifiedSchedule: {
            openTime: '05:00',
            closeTime: '22:30',
            specialRituals: ['Garuda Vahana', 'Hanumantha Vahana', 'Surya Prabha Vahana']
          }
        }
      ],
      bestVisitTimes: [
        { time: '06:00-08:00', reason: 'Morning rituals, peaceful atmosphere', crowdLevel: 'low' },
        { time: '16:00-17:30', reason: 'Post-break opening, good for darshan', crowdLevel: 'medium' },
        { time: '20:00-21:00', reason: 'Final darshan opportunity', crowdLevel: 'medium' }
      ]
    });

    // Rockfort Ganesh Temple timing data
    this.timingData.set('rockfort', {
      templeId: 'rockfort',
      templeName: 'Rockfort Ganesh Temple',
      dailySchedule: {
        openTime: '05:30',
        closeTime: '20:00',
        breaks: []
      },
      ritualTimings: [
        {
          name: 'Ganapathi Homam',
          time: '06:00',
          duration: 30,
          significance: 'Morning fire ritual to Lord Ganesha',
          crowdLevel: 'low'
        },
        {
          name: 'Abhishekam',
          time: '07:00',
          duration: 30,
          significance: 'Sacred bathing of Lord Ganesha',
          crowdLevel: 'medium'
        },
        {
          name: 'Modaka Naivedyam',
          time: '11:00',
          duration: 15,
          significance: 'Offering of sweet modakas to deity',
          crowdLevel: 'low'
        },
        {
          name: 'Sandhya Aarti',
          time: '19:00',
          duration: 30,
          significance: 'Evening prayers with city view',
          crowdLevel: 'high'
        }
      ],
      specialTimings: [
        {
          occasion: 'Vinayaka Chaturthi',
          modifiedSchedule: {
            openTime: '04:00',
            closeTime: '22:00',
            specialRituals: ['Special abhishekam', 'Modaka distribution', 'Cultural programs']
          }
        },
        {
          occasion: 'Sankashti Chaturthi',
          modifiedSchedule: {
            openTime: '05:00',
            closeTime: '21:00',
            specialRituals: ['Moonrise prayers', 'Special offerings']
          }
        }
      ],
      bestVisitTimes: [
        { time: '05:30-07:00', reason: 'Cool morning climb, sunrise view', crowdLevel: 'low' },
        { time: '18:00-19:30', reason: 'Evening aarti with city lights', crowdLevel: 'high' },
        { time: '16:00-17:30', reason: 'Afternoon visit, moderate crowds', crowdLevel: 'medium' }
      ]
    });

    // Thiruvanaikaval Temple timing data
    this.timingData.set('thiruvanaikaval', {
      templeId: 'thiruvanaikaval',
      templeName: 'Jambukeswarar Temple',
      dailySchedule: {
        openTime: '06:00',
        closeTime: '20:00',
        breaks: [
          { start: '11:00', end: '16:00', reason: 'Midday rest for deity' }
        ]
      },
      ritualTimings: [
        {
          name: 'Lingabhishekam',
          time: '06:30',
          duration: 45,
          significance: 'Sacred bathing of Shiva Linga with Cauvery water',
          crowdLevel: 'medium'
        },
        {
          name: 'Rudrabhishekam',
          time: '07:30',
          duration: 30,
          significance: 'Special abhishekam with Rudra mantras',
          crowdLevel: 'medium'
        },
        {
          name: 'Pradosha Puja',
          time: '18:30',
          duration: 45,
          significance: 'Evening worship to Lord Shiva',
          crowdLevel: 'high'
        },
        {
          name: 'Arthajama Puja',
          time: '19:30',
          duration: 30,
          significance: 'Night prayers before closure',
          crowdLevel: 'medium'
        }
      ],
      specialTimings: [
        {
          occasion: 'Shivaratri',
          modifiedSchedule: {
            openTime: '05:00',
            closeTime: '24:00',
            specialRituals: ['Night-long abhishekam', 'Rudra parayanam', 'Jagaran']
          }
        },
        {
          occasion: 'Pradosham',
          modifiedSchedule: {
            openTime: '06:00',
            closeTime: '21:00',
            specialRituals: ['Special pradosha puja', 'Nandi worship']
          }
        }
      ],
      bestVisitTimes: [
        { time: '06:00-10:30', reason: 'Morning rituals, peaceful darshan', crowdLevel: 'low' },
        { time: '16:00-18:00', reason: 'Post-break opening, good for prayers', crowdLevel: 'medium' },
        { time: '18:30-19:30', reason: 'Evening pradosha time', crowdLevel: 'high' }
      ]
    });
  }

  /**
   * Get comprehensive timing information for a temple
   */
  getTempleTimingInfo(templeId: string): TempleTimingInfo | null {
    return this.timingData.get(templeId) || null;
  }

  /**
   * Get current status of a temple (open/closed, next event, crowd level)
   */
  getCurrentTempleStatus(templeId: string, currentTime?: Date): TempleStatus {
    const timingInfo = this.timingData.get(templeId);
    if (!timingInfo) {
      return {
        isOpen: false,
        nextEvent: null,
        currentActivity: 'Unknown temple',
        crowdLevel: 'low'
      };
    }

    const now = currentTime || new Date();
    const currentTimeStr = this.formatTime(now);
    
    const isOpen = this.isTempleOpen(timingInfo, currentTimeStr);
    const nextEvent = this.getNextEvent(timingInfo, currentTimeStr);
    const currentActivity = this.getCurrentActivity(timingInfo, currentTimeStr);
    const crowdLevel = this.getCurrentCrowdLevel(timingInfo, currentTimeStr);

    return {
      isOpen,
      nextEvent,
      currentActivity,
      crowdLevel
    };
  }

  /**
   * Check if temple is currently open
   */
  private isTempleOpen(timingInfo: TempleTimingInfo, currentTime: string): boolean {
    const schedule = timingInfo.dailySchedule;
    
    // Check if within main operating hours
    if (currentTime < schedule.openTime || currentTime > schedule.closeTime) {
      return false;
    }

    // Check if in break period
    for (const breakPeriod of schedule.breaks) {
      if (currentTime >= breakPeriod.start && currentTime < breakPeriod.end) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get the next significant event (opening, closing, ritual, break)
   */
  private getNextEvent(timingInfo: TempleTimingInfo, currentTime: string): TempleStatus['nextEvent'] {
    const schedule = timingInfo.dailySchedule;
    const rituals = timingInfo.ritualTimings;
    
    // Check for next ritual
    for (const ritual of rituals) {
      if (ritual.time > currentTime) {
        return {
          type: 'ritual',
          time: ritual.time,
          name: ritual.name
        };
      }
    }

    // Check for break start
    for (const breakPeriod of schedule.breaks) {
      if (breakPeriod.start > currentTime) {
        return {
          type: 'break_start',
          time: breakPeriod.start,
          name: `Temple break (${breakPeriod.reason})`
        };
      }
    }

    // Check for break end
    for (const breakPeriod of schedule.breaks) {
      if (currentTime >= breakPeriod.start && currentTime < breakPeriod.end) {
        return {
          type: 'break_end',
          time: breakPeriod.end,
          name: 'Temple reopening'
        };
      }
    }

    // Check for closing
    if (currentTime < schedule.closeTime) {
      return {
        type: 'closing',
        time: schedule.closeTime,
        name: 'Temple closing'
      };
    }

    // Next opening (tomorrow)
    return {
      type: 'opening',
      time: schedule.openTime,
      name: 'Temple opening (next day)'
    };
  }

  /**
   * Get current activity description
   */
  private getCurrentActivity(timingInfo: TempleTimingInfo, currentTime: string): string {
    const schedule = timingInfo.dailySchedule;
    
    // Check if temple is closed
    if (currentTime < schedule.openTime || currentTime > schedule.closeTime) {
      return 'Temple is closed';
    }

    // Check if in break period
    for (const breakPeriod of schedule.breaks) {
      if (currentTime >= breakPeriod.start && currentTime < breakPeriod.end) {
        return `Temple break: ${breakPeriod.reason}`;
      }
    }

    // Check for ongoing ritual
    for (const ritual of timingInfo.ritualTimings) {
      const ritualEndTime = this.addMinutesToTime(ritual.time, ritual.duration);
      if (currentTime >= ritual.time && currentTime <= ritualEndTime) {
        return `Ongoing: ${ritual.name}`;
      }
    }

    return 'Temple is open for darshan';
  }

  /**
   * Get current crowd level based on time and rituals
   */
  private getCurrentCrowdLevel(timingInfo: TempleTimingInfo, currentTime: string): 'low' | 'medium' | 'high' | 'extreme' {
    // Check for ongoing ritual crowd levels
    for (const ritual of timingInfo.ritualTimings) {
      const ritualEndTime = this.addMinutesToTime(ritual.time, ritual.duration);
      if (currentTime >= ritual.time && currentTime <= ritualEndTime) {
        return ritual.crowdLevel;
      }
    }

    // Check best visit times
    for (const bestTime of timingInfo.bestVisitTimes) {
      const [startTime, endTime] = bestTime.time.split('-');
      if (currentTime >= startTime && currentTime <= endTime) {
        return bestTime.crowdLevel;
      }
    }

    // Default crowd level based on time of day
    const hour = parseInt(currentTime.split(':')[0]);
    if (hour >= 6 && hour <= 8) return 'low';
    if (hour >= 18 && hour <= 20) return 'high';
    return 'medium';
  }

  /**
   * Get best visiting times for a temple
   */
  getBestVisitingTimes(templeId: string): TempleTimingInfo['bestVisitTimes'] {
    const timingInfo = this.timingData.get(templeId);
    return timingInfo?.bestVisitTimes || [];
  }

  /**
   * Get ritual schedule for a temple
   */
  getRitualSchedule(templeId: string): TempleTimingInfo['ritualTimings'] {
    const timingInfo = this.timingData.get(templeId);
    return timingInfo?.ritualTimings || [];
  }

  /**
   * Get special timing information for festivals
   */
  getSpecialTimings(templeId: string, occasion?: string): TempleTimingInfo['specialTimings'] {
    const timingInfo = this.timingData.get(templeId);
    if (!timingInfo) return [];

    if (occasion) {
      return timingInfo.specialTimings.filter(st => 
        st.occasion.toLowerCase().includes(occasion.toLowerCase())
      );
    }

    return timingInfo.specialTimings;
  }

  /**
   * Check if a temple will be open at a specific time
   */
  willTempleBeOpen(templeId: string, targetTime: string): boolean {
    const timingInfo = this.timingData.get(templeId);
    if (!timingInfo) return false;

    return this.isTempleOpen(timingInfo, targetTime);
  }

  /**
   * Get temples that are currently open
   */
  getCurrentlyOpenTemples(currentTime?: Date): string[] {
    const now = currentTime || new Date();
    const currentTimeStr = this.formatTime(now);
    const openTemples: string[] = [];

    for (const [templeId, timingInfo] of this.timingData) {
      if (this.isTempleOpen(timingInfo, currentTimeStr)) {
        openTemples.push(templeId);
      }
    }

    return openTemples;
  }

  /**
   * Format Date object to HH:MM string
   */
  private formatTime(date: Date): string {
    return date.toTimeString().slice(0, 5);
  }

  /**
   * Add minutes to a time string (HH:MM format)
   */
  private addMinutesToTime(timeStr: string, minutes: number): string {
    const [hours, mins] = timeStr.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  /**
   * Update timing information for a temple
   */
  updateTempleTimings(templeId: string, timingInfo: TempleTimingInfo): void {
    this.timingData.set(templeId, timingInfo);
  }

  /**
   * Get all temple timing data
   */
  getAllTempleTimings(): Map<string, TempleTimingInfo> {
    return new Map(this.timingData);
  }
}