import { TransportationManager } from './TransportationManager';
import { TempleTimingManager } from './TempleTimingManager';
import { CrowdManagementSystem } from './CrowdManagementSystem';
import { FestivalInformationManager } from './FestivalInformationManager';
import { TempleRepository } from '../repositories/TempleRepository';

describe('Transportation and Timing System Integration', () => {
  let transportationManager: TransportationManager;
  let timingManager: TempleTimingManager;
  let crowdManager: CrowdManagementSystem;
  let festivalManager: FestivalInformationManager;
  let templeRepository: TempleRepository;

  beforeEach(() => {
    transportationManager = new TransportationManager();
    timingManager = new TempleTimingManager();
    crowdManager = new CrowdManagementSystem(timingManager);
    festivalManager = new FestivalInformationManager(timingManager, crowdManager);
    templeRepository = new TempleRepository();
  });

  describe('TransportationManager', () => {
    it('should provide transportation options to temples', () => {
      const temple = templeRepository.getTempleById('srirangam');
      expect(temple).toBeDefined();
      
      const options = transportationManager.getTransportationOptions('junction', temple!);
      
      expect(options).toBeDefined();
      expect(options.length).toBeGreaterThan(0);
      expect(options[0]).toHaveProperty('mode');
      expect(options[0]).toHaveProperty('cost');
      expect(options[0]).toHaveProperty('duration');
      expect(options[0]).toHaveProperty('estimatedMinutes');
    });

    it('should include walking option for nearby temples', () => {
      const temple = templeRepository.getTempleById('rockfort');
      expect(temple).toBeDefined();
      
      const options = transportationManager.getTransportationOptions('junction', temple!);
      const walkingOption = options.find(opt => opt.mode === 'Walking');
      
      expect(walkingOption).toBeDefined();
      expect(walkingOption!.cost).toBe(0);
    });
  });

  describe('TempleTimingManager', () => {
    it('should provide comprehensive timing information', () => {
      const timingInfo = timingManager.getTempleTimingInfo('srirangam');
      
      expect(timingInfo).toBeDefined();
      expect(timingInfo!.dailySchedule).toHaveProperty('openTime');
      expect(timingInfo!.dailySchedule).toHaveProperty('closeTime');
      expect(timingInfo!.ritualTimings).toBeDefined();
      expect(timingInfo!.ritualTimings.length).toBeGreaterThan(0);
    });

    it('should determine current temple status', () => {
      const testTime = new Date('2024-01-01T08:00:00');
      const status = timingManager.getCurrentTempleStatus('srirangam', testTime);
      
      expect(status).toHaveProperty('isOpen');
      expect(status).toHaveProperty('currentActivity');
      expect(status).toHaveProperty('crowdLevel');
      expect(status).toHaveProperty('nextEvent');
    });

    it('should provide best visiting times', () => {
      const bestTimes = timingManager.getBestVisitingTimes('rockfort');
      
      expect(bestTimes).toBeDefined();
      expect(bestTimes.length).toBeGreaterThan(0);
      expect(bestTimes[0]).toHaveProperty('time');
      expect(bestTimes[0]).toHaveProperty('reason');
      expect(bestTimes[0]).toHaveProperty('crowdLevel');
    });
  });

  describe('CrowdManagementSystem', () => {
    it('should provide crowd predictions', () => {
      const prediction = crowdManager.getCrowdPrediction('srirangam', '08:00');
      
      expect(prediction).toHaveProperty('templeId', 'srirangam');
      expect(prediction).toHaveProperty('crowdLevel');
      expect(prediction).toHaveProperty('factors');
      expect(prediction).toHaveProperty('recommendations');
      expect(prediction).toHaveProperty('waitTime');
      expect(prediction.factors.length).toBeGreaterThan(0);
    });

    it('should provide peak time warnings', () => {
      const warnings = crowdManager.getPeakTimeWarnings('rockfort');
      
      expect(warnings).toHaveProperty('templeId', 'rockfort');
      expect(warnings).toHaveProperty('peakPeriods');
      expect(warnings).toHaveProperty('avoidanceStrategies');
      expect(warnings.avoidanceStrategies.length).toBeGreaterThan(0);
    });

    it('should provide crowd management recommendations', () => {
      const recommendation = crowdManager.getCrowdManagementRecommendation('thiruvanaikaval');
      
      expect(recommendation).toHaveProperty('templeId', 'thiruvanaikaval');
      expect(recommendation).toHaveProperty('currentCrowdLevel');
      expect(recommendation).toHaveProperty('recommendedAction');
      expect(recommendation).toHaveProperty('crowdAvoidanceTips');
    });
  });

  describe('FestivalInformationManager', () => {
    it('should provide festival information for temples', () => {
      const festivals = festivalManager.getFestivalInfo('srirangam');
      
      expect(festivals).toBeDefined();
      expect(festivals.length).toBeGreaterThan(0);
      expect(festivals[0]).toHaveProperty('name');
      expect(festivals[0]).toHaveProperty('significance');
      expect(festivals[0]).toHaveProperty('specialRituals');
    });

    it('should provide festival impact assessment', () => {
      const impact = festivalManager.getFestivalImpact('srirangam', 'Vaikunta Ekadasi');
      
      expect(impact).toHaveProperty('templeId', 'srirangam');
      expect(impact).toHaveProperty('impactLevel');
      expect(impact).toHaveProperty('crowdIncrease');
      expect(impact).toHaveProperty('recommendations');
      expect(impact.recommendations.length).toBeGreaterThan(0);
    });

    it('should provide enhanced cultural context', () => {
      const context = festivalManager.getEnhancedCulturalContext('Shivaratri');
      
      expect(context).toHaveProperty('spiritualSignificance');
      expect(context).toHaveProperty('traditionalPractices');
      expect(context).toHaveProperty('culturalEtiquette');
      expect(context).toHaveProperty('devotionalActivities');
    });

    it('should get upcoming festivals', () => {
      const upcoming = festivalManager.getUpcomingFestivals(365);
      
      expect(upcoming).toBeDefined();
      expect(Array.isArray(upcoming)).toBe(true);
    });
  });

  describe('System Integration', () => {
    it('should coordinate transportation and timing information', () => {
      const temple = templeRepository.getTempleById('srirangam');
      const timingInfo = timingManager.getTempleTimingInfo('srirangam');
      const transportOptions = transportationManager.getTransportationOptions('junction', temple!);
      
      expect(temple).toBeDefined();
      expect(timingInfo).toBeDefined();
      expect(transportOptions.length).toBeGreaterThan(0);
      
      // Verify that transportation time allows for temple visit
      const fastestTransport = transportOptions[0];
      expect(fastestTransport.estimatedMinutes).toBeLessThan(60); // Should reach within an hour
    });

    it('should provide coordinated crowd and festival information', () => {
      const crowdPrediction = crowdManager.getCrowdPrediction('srirangam', '19:00', 'vaikunta_ekadasi');
      const festivalImpact = festivalManager.getFestivalImpact('srirangam', 'Vaikunta Ekadasi');
      
      expect(crowdPrediction.crowdLevel).toBe('extreme');
      expect(festivalImpact.impactLevel).toBe('major');
      expect(festivalImpact.crowdIncrease).toBeGreaterThan(100);
    });

    it('should handle temple timing changes during festivals', () => {
      const normalTiming = timingManager.getTempleTimingInfo('srirangam');
      const festivalInfo = festivalManager.getFestivalInfo('srirangam')[0]; // Vaikunta Ekadasi
      
      expect(normalTiming!.dailySchedule.openTime).toBe('06:00');
      expect(festivalInfo.timingChanges[0].modifiedOpenTime).toBe('04:00');
      expect(festivalInfo.timingChanges[0].modifiedCloseTime).toBe('23:00');
    });
  });
});