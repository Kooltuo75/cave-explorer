# Cave Explorer

An interactive web application for discovering and exploring caves around the world with comprehensive features for trip planning and safety.

🌐 **Live Demo**: Coming soon (Vercel deployment in progress)
📦 **GitHub**: https://github.com/Kooltuo75/cave-explorer

## Current Status

**Version**: 1.0.0
**Total Caves**: 339 caves from around the world
**Git Repository**: ✅ Initialized and pushed to GitHub
**Deployment**: 🚧 In progress (Vercel setup)

## Features

### Core Features
- **Interactive Map**: Powered by Mapbox GL JS with clustering and color-coded markers
- **339 Caves Worldwide**: USA, Europe, Asia, South America, Australia, Middle East, and more
- **Cave Search & Filtering**: Search by name, location, difficulty, features, depth, and length
- **3D Cave Visualization**: Explore cave structures layer by layer with Three.js
- **Geolocation**: Find caves near your current location with distance calculations

### Planning & Safety Features
- **Route Planner**: Plan multi-cave trips with automatic distance calculation
- **Route Optimization**: Nearest-neighbor algorithm to minimize travel distance
- **Google Maps Export**: Export your route directly to Google Maps for navigation
- **Weather Integration**: Real-time weather data for cave locations
- **Equipment Checklist**: Comprehensive gear tracking for cave exploration
- **Emergency Contacts**: Store and manage emergency contact information
- **Trip Sharing**: Share your cave exploration plans with friends and family
- **Offline Downloads**: Download cave data for offline access

### Cave Comparison
- **Side-by-Side Comparison**: Compare multiple caves by depth, length, difficulty, and features
- **Visual Charts**: Radar charts for feature comparison
- **Smart Recommendations**: Find similar caves based on characteristics

## Tech Stack

### Frontend
- **React** + **TypeScript** + **Vite**
- **Mapbox GL JS**: Interactive 2D/3D mapping
- **Three.js** + **React Three Fiber**: 3D cave visualization
- **@react-three/drei**: 3D helpers and controls

### Backend
- **Node.js** + **Express** + **TypeScript**
- **PostgreSQL** + **PostGIS**: Geospatial database
- **RESTful API**: Cave data management

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher with PostGIS extension)
- **Mapbox Account** (free tier available)

### 1. Database Setup

```bash
# Install PostgreSQL and PostGIS
# On Windows with PostgreSQL installed:
# Open SQL Shell (psql) and run:

CREATE DATABASE caves_db;
\c caves_db
CREATE EXTENSION postgis;

# Run the schema
psql -U your_username -d caves_db -f backend/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials:
# DATABASE_URL=postgresql://username:password@localhost:5432/caves_db
# PORT=3001

# Start the backend server
npm run dev
```

The API will be available at `http://localhost:3001`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Get your Mapbox token from https://account.mapbox.com/
# Add to .env:
# VITE_MAPBOX_TOKEN=your_mapbox_token_here
# VITE_API_URL=http://localhost:3001/api

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`

## API Endpoints

### Caves

- `GET /api/caves` - Get all caves with optional filters
  - Query params: `state`, `country`, `difficulty`, `min_length`, `max_length`, `min_depth`, `max_depth`, `has_3d_model`, `is_public`, `limit`, `offset`
- `GET /api/caves/:id` - Get cave details by ID
- `GET /api/caves/nearby` - Find caves near a location
  - Query params: `lat`, `lng`, `radius` (km)
- `POST /api/caves` - Create a new cave entry
- `GET /api/caves/features` - Get all available cave features

### Example Requests

```bash
# Get all caves in Michigan
curl "http://localhost:3001/api/caves?state=Michigan"

# Find caves within 50km of coordinates
curl "http://localhost:3001/api/caves/nearby?lat=44.5&lng=-85.0&radius=50"

# Get caves with 3D models
curl "http://localhost:3001/api/caves?has_3d_model=true"
```

## Adding Cave Data

### Manual Entry via API

```bash
curl -X POST http://localhost:3001/api/caves \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hendrie River Water Cave",
    "description": "Michigan's longest known cave with approximately 1,500 feet of passage.",
    "latitude": 46.4,
    "longitude": -87.2,
    "state": "Michigan",
    "country": "USA",
    "length_meters": 457,
    "depth_meters": 15,
    "difficulty": "intermediate",
    "cave_type": "limestone",
    "features": ["Underground River", "Tight Passages"],
    "is_public": false,
    "requires_permit": true,
    "has_3d_model": false,
    "data_source": "Michigan Karst Conservancy"
  }'
```

### Bulk Import

Create a JSON file with cave data and use the provided import script:

```bash
cd backend
node scripts/importCaves.js path/to/caves.json
```

## Data Sources

The application can integrate data from:

- **Michigan Karst Conservancy**: Michigan cave data
- **USGS**: Karst features (Open-File Report 2014-1156)
- **NSS**: National Speleological Society databases
- **State Geological Surveys**: Regional cave data

See `DATA_SOURCES.md` for detailed information on data sources and integration.

## 3D Cave Models

### Supported Formats

- **Compass** (.dat, .plt)
- **Survex** (.svx, .3d)
- **Therion** (.th)

### Adding 3D Data

1. Convert cave survey data to JSON format:
```json
{
  "cave_id": "uuid",
  "geometry": [
    {
      "geometry_type": "entrance",
      "depth_layer": 0,
      "coordinates": [[0, 0, 0], [5, 0, -2]],
      "width_meters": 3,
      "height_meters": 2.5
    },
    {
      "geometry_type": "passage",
      "depth_layer": -10,
      "coordinates": [[5, -10, -2], [15, -10, -5]],
      "width_meters": 2,
      "height_meters": 2
    }
  ]
}
```

2. Import via API or database insertion

## Project Structure

```
Cave Explorer/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CaveMap.tsx          # Interactive Mapbox map
│   │   │   ├── CaveDetails.tsx      # Cave information panel
│   │   │   ├── Cave3DView.tsx       # 3D visualization
│   │   │   └── SearchPanel.tsx      # Search and filters
│   │   ├── types/
│   │   │   └── cave.ts              # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── caveController.ts    # API logic
│   │   ├── routes/
│   │   │   └── caves.ts             # API routes
│   │   ├── types/
│   │   │   └── cave.ts              # TypeScript interfaces
│   │   └── index.ts                 # Express server
│   ├── schema.sql                   # Database schema
│   └── package.json
├── DATA_SOURCES.md                  # Data source documentation
└── README.md
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Building for Production

```bash
# Build backend
cd backend
npm run build
npm start

# Build frontend
cd frontend
npm run build
# Deploy the 'dist' folder to your hosting service
```

## Roadmap

### Phase 1: Michigan (Current)
- [x] Basic map interface
- [x] Cave search and filtering
- [x] 3D depth visualization
- [x] Geolocation features
- [ ] Import Michigan cave data
- [ ] User authentication
- [ ] Cave photo galleries

### Phase 2: United States
- [ ] Integrate USGS karst data
- [ ] NSS database connection
- [ ] State-by-state cave coverage
- [ ] Advanced 3D cave tours
- [ ] User-contributed data system

### Phase 3: Worldwide
- [ ] International cave databases
- [ ] Multi-language support
- [ ] Global search optimization
- [ ] Mobile app development
- [ ] AR cave previews

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Conservation Notice

Many cave locations are intentionally restricted to protect fragile ecosystems and prevent vandalism. This application supports conservation efforts by:

- Implementing access level controls
- Showing only publicly accessible caves by default
- Requiring authentication for sensitive location data
- Partnering with conservation organizations

**Please respect all cave access restrictions and practice responsible caving.**

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Michigan Karst Conservancy
- National Speleological Society
- USGS Karst Data Program
- Mapbox for mapping services
- Three.js community

## Support

For issues, questions, or suggestions:
- GitHub Issues: [Create an issue](#)
- Email: support@caveexplorer.com

---

Built with ❤️ for cave exploration and conservation
