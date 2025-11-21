export type CaveConditionStatus = 'good' | 'caution' | 'danger' | 'closed';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface CaveCondition {
  status: CaveConditionStatus;
  description: string;
  last_updated: string;
  reported_by?: string;
}

export interface CaveAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  start_date: string;
  end_date?: string;
  type: 'closure' | 'flooding' | 'weather' | 'wildlife' | 'maintenance' | 'other';
}

export interface Cave {
  id: string;
  name: string;
  description?: string;
  latitude: number;
  longitude: number;
  state: string;
  country: string;
  length_meters?: number;
  depth_meters?: number;
  vertical_extent_meters?: number;
  entrance_elevation_meters?: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  cave_type?: string;
  features?: string[];
  access_restrictions?: string;
  conservation_status?: string;
  requires_permit: boolean;
  is_public: boolean;
  has_3d_model: boolean;
  survey_data_format?: string;
  survey_data_url?: string;
  created_at: string;
  updated_at: string;
  data_source?: string;
  last_surveyed?: string;
  geometry?: CaveGeometry[];
  current_condition?: CaveCondition;
  alerts?: CaveAlert[];
  seasonal_notes?: string;
  best_season?: string;
  distance_km?: number; // Calculated distance from user location
}

export interface CaveGeometry {
  id: string;
  geometry_type: 'passage' | 'chamber' | 'entrance' | 'pit';
  depth_layer: number;
  coordinates: number[][];
  width_meters?: number;
  height_meters?: number;
  description?: string;
}

export interface CaveSearchFilters {
  state?: string;
  country?: string;
  min_length?: number;
  max_length?: number;
  min_depth?: number;
  max_depth?: number;
  difficulty?: string;
  features?: string[];
  has_3d_model?: boolean;
  is_public?: boolean;
  search_query?: string; // For autocomplete search
  max_distance_miles?: number; // Distance filter from user location
  sort_by?: 'distance' | 'name' | 'depth' | 'length'; // Sort order
}
