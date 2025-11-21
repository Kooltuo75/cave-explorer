# Quick Start Guide

Get Cave Explorer up and running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js v18+ installed
- [ ] PostgreSQL v14+ installed with PostGIS
- [ ] Mapbox account created (free at https://account.mapbox.com/)

## Setup Steps

### 1. Database Setup (2 minutes)

```bash
# Create database
createdb caves_db

# Enable PostGIS and create schema
psql -d caves_db -c "CREATE EXTENSION postgis;"
psql -d caves_db -f backend/schema.sql
```

### 2. Backend Setup (1 minute)

```bash
cd backend
npm install
cp .env.example .env

# Edit .env - update this line:
# DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/caves_db

npm run dev
```

Leave this terminal running. Backend should be at http://localhost:3001

### 3. Frontend Setup (1 minute)

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env

# Edit .env - add your Mapbox token:
# VITE_MAPBOX_TOKEN=pk.YOUR_MAPBOX_TOKEN_HERE

npm run dev
```

Frontend should be at http://localhost:5173

### 4. Import Sample Data (30 seconds)

Open a third terminal:

```bash
cd backend
node scripts/importSampleData.js
```

This adds 8 famous caves including Mammoth Cave, Carlsbad Caverns, and Michigan caves.

## Verify Everything Works

1. Open http://localhost:5173 in your browser
2. You should see a map centered on Michigan
3. Cave markers should appear on the map
4. Click "Locate Me" to find caves near you
5. Click any cave marker to view details
6. Try the search filters in the left panel

## Troubleshooting

### "Mapbox token not found"
- Get a free token at https://account.mapbox.com/
- Copy it to `frontend/.env` as `VITE_MAPBOX_TOKEN=pk.your_token_here`
- Restart the frontend dev server

### "Database connection failed"
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in `backend/.env` matches your setup
- Test connection: `psql -d caves_db -c "SELECT 1"`

### "No caves appear on map"
- Run the import script: `node backend/scripts/importSampleData.js`
- Check backend logs for errors
- Verify API is working: http://localhost:3001/api/caves

### Port already in use
- Frontend: Change port in `frontend/vite.config.ts`
- Backend: Change PORT in `backend/.env`

## Next Steps

### Add More Caves

Use the API to add caves:

```bash
curl -X POST http://localhost:3001/api/caves \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Cave",
    "latitude": 44.5,
    "longitude": -85.0,
    "state": "Michigan",
    "country": "USA",
    "is_public": true,
    "requires_permit": false
  }'
```

### Customize the Map

Edit `frontend/src/components/CaveMap.tsx`:
- Change initial center: `center: [-85.0, 44.5]`
- Change initial zoom: `zoom: 6`
- Change map style: `style: 'mapbox://styles/mapbox/satellite-v9'`

### Import Real Data

See `DATA_SOURCES.md` for information on:
- Michigan Karst Conservancy data
- USGS karst databases
- NSS cave databases

## Development Tips

### Hot Reload
Both frontend and backend support hot reload. Save files to see changes instantly.

### Database Tools
Use pgAdmin or psql to browse the database:
```bash
psql -d caves_db
\dt  # List tables
SELECT name, state FROM caves;  # Query caves
```

### API Testing
Use the REST client of your choice:
- `GET /api/caves?state=Michigan`
- `GET /api/caves/nearby?lat=44.5&lng=-85.0&radius=50`
- `GET /api/caves/features`

## Resources

- Full documentation: `README.md`
- Data sources: `DATA_SOURCES.md`
- API reference: http://localhost:3001/health

## Support

Having issues? Check:
1. All terminals are still running
2. Database is running: `pg_isready`
3. Check browser console for errors (F12)
4. Check backend terminal for errors

---

**You're all set! Start exploring caves! 🗺️**
