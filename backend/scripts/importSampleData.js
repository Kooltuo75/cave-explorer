const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function importCaves() {
  try {
    const dataPath = path.join(__dirname, 'sampleData.json');
    const cavesData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    console.log(`📊 Importing ${cavesData.length} caves...`);

    for (const cave of cavesData) {
      try {
        const query = `
          INSERT INTO caves (
            name, description, location, state, country,
            length_meters, depth_meters, vertical_extent_meters, entrance_elevation_meters,
            difficulty, cave_type, access_restrictions, conservation_status,
            requires_permit, is_public, has_3d_model, data_source
          ) VALUES (
            $1, $2, ST_MakePoint($3, $4)::geography, $5, $6,
            $7, $8, $9, $10,
            $11, $12, $13, $14,
            $15, $16, $17, $18
          ) RETURNING id
        `;

        const result = await pool.query(query, [
          cave.name,
          cave.description,
          cave.longitude,
          cave.latitude,
          cave.state,
          cave.country,
          cave.length_meters,
          cave.depth_meters,
          cave.vertical_extent_meters,
          cave.entrance_elevation_meters,
          cave.difficulty,
          cave.cave_type,
          cave.access_restrictions,
          cave.conservation_status,
          cave.requires_permit,
          cave.is_public,
          cave.has_3d_model,
          cave.data_source
        ]);

        const caveId = result.rows[0].id;

        // Add features
        if (cave.features && cave.features.length > 0) {
          for (const featureName of cave.features) {
            const featureQuery = `
              INSERT INTO cave_feature_mapping (cave_id, feature_id)
              SELECT $1, id FROM cave_features WHERE name = $2
              ON CONFLICT DO NOTHING
            `;
            await pool.query(featureQuery, [caveId, featureName]);
          }
        }

        console.log(`✅ Imported: ${cave.name}`);
      } catch (error) {
        console.error(`❌ Error importing ${cave.name}:`, error.message);
      }
    }

    console.log('🎉 Import complete!');

    // Show summary
    const countQuery = 'SELECT COUNT(*) as total FROM caves';
    const countResult = await pool.query(countQuery);
    console.log(`📍 Total caves in database: ${countResult.rows[0].total}`);

  } catch (error) {
    console.error('Error during import:', error);
  } finally {
    await pool.end();
  }
}

importCaves();
