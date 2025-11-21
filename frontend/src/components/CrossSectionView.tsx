import { useEffect, useRef, useState } from 'react';
import { Cave } from '../types/cave';
import './CrossSectionView.css';

interface CrossSectionViewProps {
  caves: Cave[];
  onCaveClick?: (cave: Cave) => void;
  selectedCave: Cave | null;
}

const CrossSectionView = ({ caves, onCaveClick, selectedCave }: CrossSectionViewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredCave, setHoveredCave] = useState<Cave | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 300 });

  // Find max depth for scaling
  const maxDepth = Math.max(...caves.map(c => c.depth_meters || 0), 500);
  const depthScale = maxDepth * 1.2; // Add 20% padding

  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current) {
        const parent = canvasRef.current.parentElement;
        if (parent) {
          setDimensions({
            width: parent.clientWidth,
            height: 300
          });
        }
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Define drawing area with proper spacing for legend
    const margin = { left: 80, right: 160, top: 40, bottom: 30 };
    const drawWidth = canvas.width - margin.left - margin.right;
    const drawHeight = canvas.height - margin.top - margin.bottom;

    // Draw background gradient (earth layers)
    const gradient = ctx.createLinearGradient(0, margin.top, 0, canvas.height - margin.bottom);
    gradient.addColorStop(0, '#8B4513');      // Surface - brown
    gradient.addColorStop(0.15, '#654321');   // Topsoil - dark brown
    gradient.addColorStop(0.35, '#556B2F');   // Rock layer - dark olive
    gradient.addColorStop(0.6, '#2F4F4F');    // Deep rock - dark slate
    gradient.addColorStop(1, '#1C1C1C');      // Very deep - almost black

    ctx.fillStyle = gradient;
    ctx.fillRect(margin.left, margin.top, drawWidth, drawHeight);

    // Draw surface line
    ctx.strokeStyle = '#4CAF50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(canvas.width - margin.right, margin.top);
    ctx.stroke();

    // Draw grass/surface texture
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(margin.left, margin.top - 5, drawWidth, 5);

    // Draw depth grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    const depthIntervals = [100, 200, 300, 400, 500, 1000, 2000, 3000];

    depthIntervals.forEach(depth => {
      if (depth <= depthScale) {
        const y = margin.top + (depth / depthScale) * drawHeight;
        ctx.beginPath();
        ctx.moveTo(margin.left, y);
        ctx.lineTo(canvas.width - margin.right, y);
        ctx.stroke();

        // Depth labels
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '11px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`${depth}m`, margin.left - 10, y + 4);
      }
    });

    // Draw axis labels (vertical text on left side)
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.translate(15, canvas.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Depth Below Surface', 0, 0);
    ctx.restore();

    // Sort caves by depth for better visualization
    const sortedCaves = [...caves].sort((a, b) => (a.depth_meters || 0) - (b.depth_meters || 0));

    // Calculate cave positions
    const caveSpacing = drawWidth / (sortedCaves.length + 1);

    // Draw cave markers
    sortedCaves.forEach((cave, index) => {
      const depth = cave.depth_meters || 0;
      if (depth === 0) return;

      const x = margin.left + caveSpacing * (index + 1);
      const y = margin.top + (depth / depthScale) * drawHeight;

      // Draw vertical line from surface to cave
      ctx.strokeStyle = 'rgba(52, 152, 219, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw cave circle
      const isSelected = selectedCave?.id === cave.id;
      const isHovered = hoveredCave?.id === cave.id;
      const radius = isSelected ? 8 : isHovered ? 7 : 5;

      // Glow effect for selected/hovered
      if (isSelected || isHovered) {
        ctx.shadowColor = isSelected ? '#FFD700' : '#3498db';
        ctx.shadowBlur = 15;
      }

      // Cave marker
      ctx.fillStyle = isSelected ? '#FFD700' : cave.has_3d_model ? '#9C27B0' : '#3498db';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Reset shadow
      ctx.shadowBlur = 0;

      // Outline
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Draw cave name for selected/hovered
      if (isSelected || isHovered) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(cave.name, x, y - radius - 8);

        ctx.font = '10px Arial';
        ctx.fillText(`${depth}m deep`, x, y - radius - 20);
      }
    });

    // Draw legend (positioned within right margin)
    const legendX = canvas.width - margin.right + 20;
    const legendY = margin.top + 10;
    const legendWidth = 130;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(legendX - 10, legendY - 10, legendWidth, 70);

    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(legendX, legendY + 5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '11px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Standard Cave', legendX + 10, legendY + 9);

    ctx.fillStyle = '#9C27B0';
    ctx.beginPath();
    ctx.arc(legendX, legendY + 25, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Has 3D Model', legendX + 10, legendY + 29);

    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(legendX, legendY + 45, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Selected', legendX + 10, legendY + 49);

  }, [caves, selectedCave, hoveredCave, dimensions, depthScale]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !onCaveClick) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const margin = { left: 80, right: 160, top: 40, bottom: 30 };
    const drawWidth = canvas.width - margin.left - margin.right;
    const drawHeight = canvas.height - margin.top - margin.bottom;

    const sortedCaves = [...caves].sort((a, b) => (a.depth_meters || 0) - (b.depth_meters || 0));
    const caveSpacing = drawWidth / (sortedCaves.length + 1);

    sortedCaves.forEach((cave, index) => {
      const depth = cave.depth_meters || 0;
      if (depth === 0) return;

      const caveX = margin.left + caveSpacing * (index + 1);
      const caveY = margin.top + (depth / depthScale) * drawHeight;

      const distance = Math.sqrt(Math.pow(x - caveX, 2) + Math.pow(y - caveY, 2));
      if (distance < 10) {
        onCaveClick(cave);
      }
    });
  };

  const handleCanvasMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const margin = { left: 80, right: 160, top: 40, bottom: 30 };
    const drawWidth = canvas.width - margin.left - margin.right;
    const drawHeight = canvas.height - margin.top - margin.bottom;

    const sortedCaves = [...caves].sort((a, b) => (a.depth_meters || 0) - (b.depth_meters || 0));
    const caveSpacing = drawWidth / (sortedCaves.length + 1);

    let foundCave: Cave | null = null;

    sortedCaves.forEach((cave, index) => {
      const depth = cave.depth_meters || 0;
      if (depth === 0) return;

      const caveX = margin.left + caveSpacing * (index + 1);
      const caveY = margin.top + (depth / depthScale) * drawHeight;

      const distance = Math.sqrt(Math.pow(x - caveX, 2) + Math.pow(y - caveY, 2));
      if (distance < 10) {
        foundCave = cave;
      }
    });

    setHoveredCave(foundCave);
    canvas.style.cursor = foundCave ? 'pointer' : 'default';
  };

  return (
    <div className="cross-section-container">
      <div className="cross-section-header">
        <h3>Cross-Section View</h3>
        <p>Showing {caves.filter(c => (c.depth_meters || 0) > 0).length} caves by depth</p>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={() => setHoveredCave(null)}
        className="cross-section-canvas"
      />
    </div>
  );
};

export default CrossSectionView;
