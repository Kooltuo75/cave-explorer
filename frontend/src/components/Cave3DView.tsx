import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Cave } from '../types/cave';
import './Cave3DView.css';

interface Cave3DViewProps {
  cave: Cave;
}

interface CaveGeometryVisualizationProps {
  geometry: any[];
}

const CaveGeometryVisualization = ({ geometry }: CaveGeometryVisualizationProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  useFrame(() => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  // Generate cave passages from geometry data
  const renderCaveGeometry = () => {
    if (!geometry || geometry.length === 0) {
      // Create a demo cave structure if no data available
      return (
        <group>
          {/* Main entrance shaft */}
          <mesh position={[0, -5, 0]}>
            <cylinderGeometry args={[3, 2.5, 10, 16]} />
            <meshStandardMaterial color="#8B4513" transparent opacity={0.6} />
          </mesh>

          {/* Chamber 1 */}
          <mesh position={[0, -12, 0]}>
            <sphereGeometry args={[6, 16, 16]} />
            <meshStandardMaterial color="#A0522D" transparent opacity={0.5} wireframe />
          </mesh>

          {/* Passage to chamber 2 */}
          <mesh position={[8, -12, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[2, 2, 10, 12]} />
            <meshStandardMaterial color="#8B4513" transparent opacity={0.6} />
          </mesh>

          {/* Chamber 2 */}
          <mesh position={[13, -12, 0]}>
            <boxGeometry args={[8, 6, 8]} />
            <meshStandardMaterial color="#A0522D" transparent opacity={0.5} wireframe />
          </mesh>

          {/* Deep pit */}
          <mesh position={[13, -20, 0]}>
            <cylinderGeometry args={[2, 1.5, 12, 12]} />
            <meshStandardMaterial color="#654321" transparent opacity={0.7} />
          </mesh>

          {/* Depth markers */}
          <Text position={[0, 0, 0]} fontSize={1} color="#3498db">
            Surface
          </Text>
          <Text position={[0, -10, 0]} fontSize={0.7} color="#f39c12">
            -10m
          </Text>
          <Text position={[0, -20, 0]} fontSize={0.7} color="#e74c3c">
            -20m
          </Text>
        </group>
      );
    }

    // Render actual cave geometry data
    return geometry.map((geom, index) => {
      const depth = geom.depth_layer || 0;
      const color = depth < -20 ? '#e74c3c' : depth < -10 ? '#f39c12' : '#3498db';

      return (
        <group key={index}>
          <mesh position={[0, depth / 2, 0]}>
            <cylinderGeometry args={[geom.width_meters || 2, geom.width_meters || 2, Math.abs(depth) || 5, 12]} />
            <meshStandardMaterial color={color} transparent opacity={0.6} />
          </mesh>
          <Text position={[0, depth, 0]} fontSize={0.5} color={color}>
            {geom.geometry_type}
          </Text>
        </group>
      );
    });
  };

  return (
    <group ref={groupRef}>
      {renderCaveGeometry()}
    </group>
  );
};

const Cave3DView = ({ cave }: Cave3DViewProps) => {
  const [showDepthLayers, setShowDepthLayers] = useState(true);
  const [showWireframe, setShowWireframe] = useState(true);

  return (
    <div className="cave-3d-view">
      <div className="view-controls">
        <label>
          <input
            type="checkbox"
            checked={showDepthLayers}
            onChange={(e) => setShowDepthLayers(e.target.checked)}
          />
          <span>Show Depth Layers</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={showWireframe}
            onChange={(e) => setShowWireframe(e.target.checked)}
          />
          <span>Wireframe Mode</span>
        </label>
      </div>

      <div className="canvas-container">
        <Canvas>
          <PerspectiveCamera makeDefault position={[20, 10, 20]} />
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={5}
            maxDistance={100}
          />

          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#3498db" />
          <spotLight
            position={[0, 20, 0]}
            angle={0.3}
            penumbra={1}
            intensity={1}
            castShadow
          />

          {/* Ground reference grid */}
          <Grid
            args={[50, 50]}
            cellSize={5}
            cellThickness={0.5}
            cellColor="#34495e"
            sectionSize={10}
            sectionThickness={1}
            sectionColor="#3498db"
            fadeDistance={100}
            fadeStrength={1}
            followCamera={false}
            position={[0, 0, 0]}
          />

          {/* Surface plane */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial color="#27ae60" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>

          {/* Cave geometry */}
          <CaveGeometryVisualization geometry={cave.geometry || []} />

          {/* Depth layer indicators */}
          {showDepthLayers && (
            <group>
              {[0, -10, -20, -30, -40].map((depth) => (
                <mesh key={depth} rotation={[-Math.PI / 2, 0, 0]} position={[0, depth, 0]}>
                  <ringGeometry args={[8, 10, 32]} />
                  <meshBasicMaterial
                    color={depth === 0 ? '#27ae60' : depth >= -20 ? '#f39c12' : '#e74c3c'}
                    transparent
                    opacity={0.2}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Coordinate axes helper */}
          <axesHelper args={[15]} />
        </Canvas>
      </div>

      <div className="depth-legend">
        <h4>Depth Layers</h4>
        <div className="legend-item">
          <span className="color-box green"></span>
          <span>Surface (0m)</span>
        </div>
        <div className="legend-item">
          <span className="color-box orange"></span>
          <span>Shallow (-10 to -20m)</span>
        </div>
        <div className="legend-item">
          <span className="color-box red"></span>
          <span>Deep (-20m+)</span>
        </div>
      </div>

      <div className="view-info">
        <p>Click and drag to rotate • Scroll to zoom • Right-click and drag to pan</p>
      </div>
    </div>
  );
};

export default Cave3DView;
