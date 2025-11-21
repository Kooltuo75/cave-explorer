import { Request, Response } from 'express';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const getAllCaves = async (req: Request, res: Response) => {
  try {
    const {
      state,
      country = 'USA',
      min_length,
      max_length,
      min_depth,
      max_depth,
      difficulty,
      has_3d_model,
      is_public,
      limit = 100,
      offset = 0
    } = req.query;

    let query = `
      SELECT
        c.id,
        c.name,
        c.description,
        ST_Y(c.location::geometry) as latitude,
        ST_X(c.location::geometry) as longitude,
        c.state,
        c.country,
        c.length_meters,
        c.depth_meters,
        c.vertical_extent_meters,
        c.entrance_elevation_meters,
        c.difficulty,
        c.cave_type,
        c.access_restrictions,
        c.conservation_status,
        c.requires_permit,
        c.is_public,
        c.has_3d_model,
        c.survey_data_format,
        c.survey_data_url,
        c.created_at,
        c.updated_at,
        c.data_source,
        c.last_surveyed,
        ARRAY_AGG(cf.name) FILTER (WHERE cf.name IS NOT NULL) as features
      FROM caves c
      LEFT JOIN cave_feature_mapping cfm ON c.id = cfm.cave_id
      LEFT JOIN cave_features cf ON cfm.feature_id = cf.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 1;

    if (state) {
      query += ` AND c.state = $${paramCount}`;
      params.push(state);
      paramCount++;
    }

    if (country) {
      query += ` AND c.country = $${paramCount}`;
      params.push(country);
      paramCount++;
    }

    if (min_length) {
      query += ` AND c.length_meters >= $${paramCount}`;
      params.push(min_length);
      paramCount++;
    }

    if (max_length) {
      query += ` AND c.length_meters <= $${paramCount}`;
      params.push(max_length);
      paramCount++;
    }

    if (min_depth) {
      query += ` AND c.depth_meters >= $${paramCount}`;
      params.push(min_depth);
      paramCount++;
    }

    if (max_depth) {
      query += ` AND c.depth_meters <= $${paramCount}`;
      params.push(max_depth);
      paramCount++;
    }

    if (difficulty) {
      query += ` AND c.difficulty = $${paramCount}`;
      params.push(difficulty);
      paramCount++;
    }

    if (has_3d_model !== undefined) {
      query += ` AND c.has_3d_model = $${paramCount}`;
      params.push(has_3d_model === 'true');
      paramCount++;
    }

    if (is_public !== undefined) {
      query += ` AND c.is_public = $${paramCount}`;
      params.push(is_public === 'true');
      paramCount++;
    }

    query += `
      GROUP BY c.id
      ORDER BY c.name
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json({
      caves: result.rows,
      total: result.rowCount,
      limit: Number(limit),
      offset: Number(offset)
    });
  } catch (error) {
    console.error('Error fetching caves:', error);
    res.status(500).json({ error: 'Failed to fetch caves' });
  }
};

export const getCaveById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const caveQuery = `
      SELECT
        c.id,
        c.name,
        c.description,
        ST_Y(c.location::geometry) as latitude,
        ST_X(c.location::geometry) as longitude,
        c.state,
        c.country,
        c.length_meters,
        c.depth_meters,
        c.vertical_extent_meters,
        c.entrance_elevation_meters,
        c.difficulty,
        c.cave_type,
        c.access_restrictions,
        c.conservation_status,
        c.requires_permit,
        c.is_public,
        c.has_3d_model,
        c.survey_data_format,
        c.survey_data_url,
        c.created_at,
        c.updated_at,
        c.data_source,
        c.last_surveyed,
        ARRAY_AGG(cf.name) FILTER (WHERE cf.name IS NOT NULL) as features
      FROM caves c
      LEFT JOIN cave_feature_mapping cfm ON c.id = cfm.cave_id
      LEFT JOIN cave_features cf ON cfm.feature_id = cf.id
      WHERE c.id = $1
      GROUP BY c.id
    `;

    const caveResult = await pool.query(caveQuery, [id]);

    if (caveResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cave not found' });
    }

    // Get 3D geometry if available
    const geometryQuery = `
      SELECT
        id,
        geometry_type,
        depth_layer,
        coordinates,
        width_meters,
        height_meters,
        description
      FROM cave_geometry
      WHERE cave_id = $1
      ORDER BY depth_layer DESC
    `;

    const geometryResult = await pool.query(geometryQuery, [id]);

    res.json({
      ...caveResult.rows[0],
      geometry: geometryResult.rows
    });
  } catch (error) {
    console.error('Error fetching cave:', error);
    res.status(500).json({ error: 'Failed to fetch cave details' });
  }
};

export const findCavesNearby = async (req: Request, res: Response) => {
  try {
    const { lat, lng, radius = 50 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const query = `
      SELECT * FROM find_caves_near($1, $2, $3)
    `;

    const result = await pool.query(query, [
      Number(lat),
      Number(lng),
      Number(radius)
    ]);

    res.json({
      caves: result.rows,
      search_location: { lat: Number(lat), lng: Number(lng) },
      radius_km: Number(radius)
    });
  } catch (error) {
    console.error('Error finding nearby caves:', error);
    res.status(500).json({ error: 'Failed to find nearby caves' });
  }
};

export const createCave = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      latitude,
      longitude,
      state,
      country = 'USA',
      length_meters,
      depth_meters,
      vertical_extent_meters,
      entrance_elevation_meters,
      difficulty,
      cave_type,
      access_restrictions,
      conservation_status,
      requires_permit = false,
      is_public = true,
      has_3d_model = false,
      survey_data_format,
      survey_data_url,
      data_source,
      last_surveyed,
      features = []
    } = req.body;

    if (!name || !latitude || !longitude) {
      return res.status(400).json({ error: 'Name, latitude, and longitude are required' });
    }

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Insert cave
      const insertCaveQuery = `
        INSERT INTO caves (
          name, description, location, state, country,
          length_meters, depth_meters, vertical_extent_meters, entrance_elevation_meters,
          difficulty, cave_type, access_restrictions, conservation_status,
          requires_permit, is_public, has_3d_model, survey_data_format,
          survey_data_url, data_source, last_surveyed
        ) VALUES (
          $1, $2, ST_MakePoint($3, $4)::geography, $5, $6,
          $7, $8, $9, $10,
          $11, $12, $13, $14,
          $15, $16, $17, $18,
          $19, $20, $21
        ) RETURNING id
      `;

      const caveResult = await client.query(insertCaveQuery, [
        name, description, longitude, latitude, state, country,
        length_meters, depth_meters, vertical_extent_meters, entrance_elevation_meters,
        difficulty, cave_type, access_restrictions, conservation_status,
        requires_permit, is_public, has_3d_model, survey_data_format,
        survey_data_url, data_source, last_surveyed
      ]);

      const caveId = caveResult.rows[0].id;

      // Insert feature mappings
      if (features.length > 0) {
        for (const featureName of features) {
          const featureQuery = `
            INSERT INTO cave_feature_mapping (cave_id, feature_id)
            SELECT $1, id FROM cave_features WHERE name = $2
          `;
          await client.query(featureQuery, [caveId, featureName]);
        }
      }

      await client.query('COMMIT');

      res.status(201).json({ id: caveId, message: 'Cave created successfully' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating cave:', error);
    res.status(500).json({ error: 'Failed to create cave' });
  }
};

export const getFeatures = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT id, name, category, description
      FROM cave_features
      ORDER BY category, name
    `;

    const result = await pool.query(query);
    res.json({ features: result.rows });
  } catch (error) {
    console.error('Error fetching features:', error);
    res.status(500).json({ error: 'Failed to fetch features' });
  }
};
