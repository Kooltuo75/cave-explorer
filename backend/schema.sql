-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Caves table
CREATE TABLE caves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Geospatial data (using PostGIS)
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'USA',

    -- Cave characteristics
    length_meters DECIMAL(10, 2),
    depth_meters DECIMAL(10, 2),
    vertical_extent_meters DECIMAL(10, 2),
    entrance_elevation_meters DECIMAL(10, 2),

    -- Classification
    difficulty VARCHAR(50) CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')),
    cave_type VARCHAR(100),

    -- Access and conservation
    access_restrictions TEXT,
    conservation_status VARCHAR(100),
    requires_permit BOOLEAN DEFAULT false,
    is_public BOOLEAN DEFAULT true,

    -- 3D data
    has_3d_model BOOLEAN DEFAULT false,
    survey_data_format VARCHAR(50),
    survey_data_url TEXT,

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_source VARCHAR(255),
    last_surveyed DATE,

    -- Spatial index on location
    CONSTRAINT valid_coordinates CHECK (
        ST_X(location::geometry) BETWEEN -180 AND 180 AND
        ST_Y(location::geometry) BETWEEN -90 AND 90
    )
);

-- Create spatial index
CREATE INDEX idx_caves_location ON caves USING GIST(location);

-- Features lookup table
CREATE TABLE cave_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) CHECK (category IN ('geological', 'biological', 'hydrological', 'archaeological')),
    description TEXT
);

-- Junction table for cave-feature relationships
CREATE TABLE cave_feature_mapping (
    cave_id UUID REFERENCES caves(id) ON DELETE CASCADE,
    feature_id UUID REFERENCES cave_features(id) ON DELETE CASCADE,
    PRIMARY KEY (cave_id, feature_id)
);

-- 3D geometry data for cave passages
CREATE TABLE cave_geometry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cave_id UUID REFERENCES caves(id) ON DELETE CASCADE,
    geometry_type VARCHAR(50) CHECK (geometry_type IN ('passage', 'chamber', 'entrance', 'pit')),
    depth_layer INTEGER NOT NULL, -- meters from surface (negative values)
    coordinates JSONB NOT NULL, -- Array of 3D coordinates [[x, y, z], ...]
    width_meters DECIMAL(10, 2),
    height_meters DECIMAL(10, 2),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cave_geometry_cave_id ON cave_geometry(cave_id);
CREATE INDEX idx_cave_geometry_depth ON cave_geometry(depth_layer);

-- Insert common cave features
INSERT INTO cave_features (name, category, description) VALUES
    ('Stalactites', 'geological', 'Icicle-shaped formations hanging from cave ceiling'),
    ('Stalagmites', 'geological', 'Cone-shaped formations rising from cave floor'),
    ('Underground River', 'hydrological', 'Flowing water course within the cave'),
    ('Underground Lake', 'hydrological', 'Standing body of water within the cave'),
    ('Bat Colony', 'biological', 'Significant bat population'),
    ('Flowstone', 'geological', 'Sheet-like deposits of calcite'),
    ('Columns', 'geological', 'Formations where stalactites and stalagmites meet'),
    ('Helictites', 'geological', 'Twisted or curved speleothems'),
    ('Cave Pearls', 'geological', 'Small, rounded calcite formations'),
    ('Ancient Drawings', 'archaeological', 'Historical or prehistoric cave art'),
    ('Fossils', 'archaeological', 'Preserved remains of ancient organisms'),
    ('Ice Formations', 'geological', 'Permanent or seasonal ice features'),
    ('Lava Tubes', 'geological', 'Tunnels formed by flowing lava'),
    ('Vertical Drop', 'geological', 'Significant vertical shaft or pit'),
    ('Tight Passages', 'geological', 'Narrow passages requiring crawling or squeezing'),
    ('Large Chambers', 'geological', 'Expansive open spaces within the cave');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_caves_updated_at BEFORE UPDATE ON caves
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to search caves by proximity (near me feature)
CREATE OR REPLACE FUNCTION find_caves_near(
    lat DECIMAL,
    lng DECIMAL,
    radius_km DECIMAL DEFAULT 50
)
RETURNS TABLE (
    id UUID,
    name VARCHAR,
    distance_km DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id,
        c.name,
        ROUND(
            ST_Distance(
                c.location,
                ST_MakePoint(lng, lat)::geography
            ) / 1000, 2
        ) as distance_km
    FROM caves c
    WHERE ST_DWithin(
        c.location,
        ST_MakePoint(lng, lat)::geography,
        radius_km * 1000
    )
    ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;
