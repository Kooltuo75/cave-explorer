export interface Cave {
  id: string;
  name: string;
  description?: string;
  latitude: number;
  longitude: number;
  state: string;
  country: string;

  // Cave characteristics
  length_meters?: number;
  depth_meters?: number;
  vertical_extent_meters?: number;
  entrance_elevation_meters?: number;

  // Features and classifications
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  cave_type?: string; // limestone, lava tube, sea cave, etc.
  features: string[]; // formations, underground river, bats, etc.

  // Access and conservation
  access_restrictions?: string;
  conservation_status?: string;
  requires_permit: boolean;
  is_public: boolean;

  // 3D data
  has_3d_model: boolean;
  survey_data_format?: 'compass' | 'survex' | 'therion' | 'other';
  survey_data_url?: string;

  // Metadata
  created_at: Date;
  updated_at: Date;
  data_source?: string;
  last_surveyed?: Date;
}

export interface CaveGeometry {
  cave_id: string;
  geometry_type: 'passage' | 'chamber' | 'entrance' | 'pit';
  depth_layer: number; // meters from surface (negative values)
  coordinates: number[][]; // 3D coordinates [x, y, z]
  width_meters?: number;
  height_meters?: number;
}

export interface CaveSearchFilters {
  state?: string;
  country?: string;
  min_length?: number;
  max_length?: number;
  min_depth?: number;
  max_depth?: number;
  difficulty?: string[];
  features?: string[];
  has_3d_model?: boolean;
  is_public?: boolean;

  // Geolocation search
  near_lat?: number;
  near_lng?: number;
  radius_km?: number;
}

export interface CaveFeature {
  id: string;
  name: string;
  category: 'geological' | 'biological' | 'hydrological' | 'archaeological';
  description?: string;
}
