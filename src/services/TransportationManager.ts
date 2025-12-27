import { Temple } from '../models';

/**
 * Transportation option with detailed information
 */
export interface TransportationOption {
  mode: string;
  cost: number;
  duration: string;
  estimatedMinutes: number;
  reliability: 'high' | 'medium' | 'low';
  tips: string[];
  availability: {
    startTime: string;
    endTime: string;
    frequency?: string;
  };
}

/**
 * Transportation route between locations
 */
export interface TransportationRoute {
  from: string;
  to: string;
  options: TransportationOption[];
  totalDistance: number;
  trafficFactor: number;
}

/**
 * Transportation Manager - Manages transportation information with costs and travel times
 * Provides multiple transport options with current costs and estimated travel times
 */
export class TransportationManager {
  private commonLocations: Map<string, { lat: number; lng: number }> = new Map();
  private transportationRates: Map<string, { baseRate: number; perKmRate: number; minimumFare: number }> = new Map();

  constructor() {
    this.initializeCommonLocations();
    this.initializeTransportationRates();
  }

  /**
   * Initialize common locations in Trichy
   */
  private initializeCommonLocations(): void {
    this.commonLocations.set('junction', { lat: 10.8155, lng: 78.6856 });
    this.commonLocations.set('central_bus_stand', { lat: 10.8066, lng: 78.6856 });
    this.commonLocations.set('railway_station', { lat: 10.8066, lng: 78.6856 });
    this.commonLocations.set('airport', { lat: 10.7654, lng: 78.7097 });
    this.commonLocations.set('cantonment', { lat: 10.8155, lng: 78.6856 });
    this.commonLocations.set('thillai_nagar', { lat: 10.8300, lng: 78.6900 });
  }

  /**
   * Initialize transportation rates and pricing
   */
  private initializeTransportationRates(): void {
    this.transportationRates.set('auto', { baseRate: 25, perKmRate: 12, minimumFare: 25 });
    this.transportationRates.set('taxi', { baseRate: 50, perKmRate: 20, minimumFare: 100 });
    this.transportationRates.set('bus', { baseRate: 8, perKmRate: 2, minimumFare: 8 });
    this.transportationRates.set('bike_taxi', { baseRate: 15, perKmRate: 8, minimumFare: 20 });
  }

  /**
   * Get transportation options from a location to a temple
   */
  getTransportationOptions(fromLocation: string, temple: Temple): TransportationOption[] {
    const options: TransportationOption[] = [];
    const distance = this.calculateDistanceToTemple(fromLocation, temple);
    
    // Auto rickshaw option
    options.push(this.createAutoOption(distance, temple));
    
    // Bus option (if available)
    const busOption = this.createBusOption(fromLocation, temple, distance);
    if (busOption) {
      options.push(busOption);
    }
    
    // Taxi option
    options.push(this.createTaxiOption(distance, temple));
    
    // Walking option (if reasonable distance)
    if (distance <= 2) {
      options.push(this.createWalkingOption(distance, temple));
    }
    
    // Bike taxi option (for shorter distances)
    if (distance <= 5) {
      options.push(this.createBikeTaxiOption(distance, temple));
    }

    return options.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
  }

  /**
   * Create auto rickshaw transportation option
   */
  private createAutoOption(distance: number, temple: Temple): TransportationOption {
    const rates = this.transportationRates.get('auto')!;
    const cost = Math.max(rates.minimumFare, rates.baseRate + (distance * rates.perKmRate));
    const estimatedMinutes = Math.round(distance * 4 + this.getTrafficDelay(temple)); // 4 min per km + traffic
    
    return {
      mode: 'Auto Rickshaw',
      cost: Math.round(cost),
      duration: `${estimatedMinutes} minutes`,
      estimatedMinutes,
      reliability: 'high',
      tips: [
        'Negotiate fare before starting',
        'Ask for meter or agree on fixed rate',
        'Keep small change ready',
        'Show temple name in Tamil if needed'
      ],
      availability: {
        startTime: '05:00',
        endTime: '23:00',
        frequency: 'On demand'
      }
    };
  }

  /**
   * Create bus transportation option
   */
  private createBusOption(fromLocation: string, temple: Temple, distance: number): TransportationOption | null {
    // Check if there are direct bus routes to major temples
    const busRoutes = this.getBusRoutes(fromLocation, temple.id);
    if (!busRoutes) {
      return null;
    }

    const rates = this.transportationRates.get('bus')!;
    const cost = Math.max(rates.minimumFare, rates.baseRate + (distance * rates.perKmRate));
    const estimatedMinutes = Math.round(distance * 6 + 10); // 6 min per km + waiting time
    
    return {
      mode: `Bus ${busRoutes.routeNumber}`,
      cost: Math.round(cost),
      duration: `${estimatedMinutes} minutes`,
      estimatedMinutes,
      reliability: 'medium',
      tips: [
        `Take ${busRoutes.routeNumber} from ${busRoutes.boardingPoint}`,
        'Keep exact change for ticket',
        'Ask conductor for temple stop',
        'Buses run frequently during day hours'
      ],
      availability: {
        startTime: '06:00',
        endTime: '22:00',
        frequency: busRoutes.frequency
      }
    };
  }

  /**
   * Create taxi transportation option
   */
  private createTaxiOption(distance: number, temple: Temple): TransportationOption {
    const rates = this.transportationRates.get('taxi')!;
    const cost = Math.max(rates.minimumFare, rates.baseRate + (distance * rates.perKmRate));
    const estimatedMinutes = Math.round(distance * 3 + this.getTrafficDelay(temple)); // 3 min per km + traffic
    
    return {
      mode: 'Taxi/Cab',
      cost: Math.round(cost),
      duration: `${estimatedMinutes} minutes`,
      estimatedMinutes,
      reliability: 'high',
      tips: [
        'Book through app for fixed pricing',
        'Confirm destination before starting',
        'AC available in most taxis',
        'More comfortable for longer distances'
      ],
      availability: {
        startTime: '24/7',
        endTime: '24/7',
        frequency: 'On demand'
      }
    };
  }

  /**
   * Create walking transportation option
   */
  private createWalkingOption(distance: number, temple: Temple): TransportationOption {
    const estimatedMinutes = Math.round(distance * 15); // 15 minutes per km walking
    
    return {
      mode: 'Walking',
      cost: 0,
      duration: `${estimatedMinutes} minutes`,
      estimatedMinutes,
      reliability: 'high',
      tips: [
        'Wear comfortable walking shoes',
        'Carry water bottle',
        'Use shade when possible',
        'Be aware of traffic while crossing roads'
      ],
      availability: {
        startTime: '24/7',
        endTime: '24/7'
      }
    };
  }

  /**
   * Create bike taxi transportation option
   */
  private createBikeTaxiOption(distance: number, temple: Temple): TransportationOption {
    const rates = this.transportationRates.get('bike_taxi')!;
    const cost = Math.max(rates.minimumFare, rates.baseRate + (distance * rates.perKmRate));
    const estimatedMinutes = Math.round(distance * 2.5 + 5); // 2.5 min per km + pickup time
    
    return {
      mode: 'Bike Taxi',
      cost: Math.round(cost),
      duration: `${estimatedMinutes} minutes`,
      estimatedMinutes,
      reliability: 'medium',
      tips: [
        'Book through mobile app',
        'Helmet provided by driver',
        'Faster in traffic conditions',
        'Good for solo travelers'
      ],
      availability: {
        startTime: '06:00',
        endTime: '22:00',
        frequency: 'On demand'
      }
    };
  }

  /**
   * Calculate distance from common location to temple
   */
  private calculateDistanceToTemple(fromLocation: string, temple: Temple): number {
    const origin = this.commonLocations.get(fromLocation.toLowerCase());
    if (!origin) {
      // If location not found, use distance from junction as fallback
      return temple.location.distanceFromJunction;
    }

    return this.calculateDistance(origin, temple.location.coordinates);
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  private calculateDistance(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(coord2.lat - coord1.lat);
    const dLng = this.toRadians(coord2.lng - coord1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(coord1.lat)) * Math.cos(this.toRadians(coord2.lat)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get traffic delay based on temple popularity and time
   */
  private getTrafficDelay(temple: Temple): number {
    if (temple.significance.category === 'major') {
      return 5; // 5 minutes extra for major temples
    }
    return 2; // 2 minutes for other temples
  }

  /**
   * Get bus routes to specific temples
   */
  private getBusRoutes(fromLocation: string, templeId: string): { routeNumber: string; boardingPoint: string; frequency: string } | null {
    const routes = new Map([
      ['srirangam', { routeNumber: '#1, #128', boardingPoint: 'Central Bus Stand', frequency: 'Every 10 minutes' }],
      ['rockfort', { routeNumber: '#2, #7', boardingPoint: 'Junction', frequency: 'Every 15 minutes' }],
      ['thiruvanaikaval', { routeNumber: '#18, #20', boardingPoint: 'Central Bus Stand', frequency: 'Every 20 minutes' }]
    ]);

    return routes.get(templeId) || null;
  }

  /**
   * Update transportation costs based on current rates
   */
  updateTransportationRates(mode: string, rates: { baseRate: number; perKmRate: number; minimumFare: number }): void {
    this.transportationRates.set(mode, rates);
  }

  /**
   * Get current transportation rates
   */
  getTransportationRates(): Map<string, { baseRate: number; perKmRate: number; minimumFare: number }> {
    return new Map(this.transportationRates);
  }

  /**
   * Add new common location
   */
  addCommonLocation(name: string, coordinates: { lat: number; lng: number }): void {
    this.commonLocations.set(name.toLowerCase(), coordinates);
  }

  /**
   * Get all common locations
   */
  getCommonLocations(): Map<string, { lat: number; lng: number }> {
    return new Map(this.commonLocations);
  }
}