# Cave Data Sources

## Michigan-Specific Sources

### Michigan Karst Conservancy
- **Website**: mkc.caves.org
- **Resources**: Owns Fiborn Karst Preserve (480 acres) in Upper Peninsula
- **Notable Cave**: Hendrie River Water Cave - Michigan's longest known cave (~1,500 feet)
- **Founded**: 1982
- **Data Access**: Contact organization directly

### Michigan Natural Features Inventory (MSU)
- **Website**: mnfi.anr.msu.edu
- **Coverage**: Caves in eastern Upper Peninsula and southeast Lower Michigan
- **Data Type**: Natural features inventory with cave locations

### Michigan Geological Survey
- **Website**: mgs.wmich.edu
- **Resources**: Geological data and cave documentation
- **Historical Document**: "SOMETHING ABOUT CAVES in MICHIGAN" by Helen M. Martin

## National/US Sources

### National Speleological Society (NSS)
- **Website**: caves.org
- **Database**: Bob Gulden's Long and Deep Caves database (maintained by successor "Little Bob")
- **Coverage**: Comprehensive US cave database
- **Data Access**: Member access or contact NSS Geo2 section

### USGS Karst Data
- **Report**: Open-File Report 2014-1156 "Karst in the United States: A Digital Map Compilation and Database"
- **Coverage**: ~18% of US underlain by karst features
- **API Access**: ScienceBase Catalog API (sciencebase.gov)
- **Datasets**:
  - Karst Map of Conterminous US (2020)
  - National Hydrography Dataset (NHD)
  - Appalachian LCC Cave and Karst Classification

### The National Map (USGS)
- **API**: TNMAccess API
- **Data**: Downloadable geospatial products

## International Sources

### CaveBob.com
- **Coverage**: Worldwide long and deep caves rankings
- **Data**: Cave statistics, depths, lengths

### World Cave Database
- **Resource**: Historical cave database (www-sop.inria.fr/agos-sophia/sis/DB)

## 3D Cave Survey Data Formats

### Standard Formats
- **Compass**: .dat (data), .plt (compiled plot)
- **Survex**: .svx (source), .3d (compiled model)
- **Therion**: .th (data), can import/export .plt, .3d, .xyz, VRML, DXF

### Conversion Tools
- Therion can import Compass and Survex formats
- Cross-platform tools available for format conversion

## API Integration Plan

1. **Phase 1 (Michigan)**
   - Manually compile data from Michigan Karst Conservancy
   - USGS ScienceBase API for Michigan karst features
   - MNFI data requests

2. **Phase 2 (US)**
   - USGS Open-File Report 2014-1156 database
   - NSS database integration (with permissions)
   - The National Map API for topographic context

3. **Phase 3 (World)**
   - CaveBob database integration
   - International speleological society databases
   - User-contributed data system

## Data Privacy & Conservation Notes

Many cave locations are intentionally restricted to prevent vandalism and protect sensitive ecosystems. Will need:
- Access control system
- Data sensitivity levels
- Partnership agreements with conservation organizations
