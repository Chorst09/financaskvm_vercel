export type ViewMode = '2d' | '3d' | 'split' | '360';

export type Camera3DMode = 'aerial' | 'first_person';

export type SunTimeOfDay = 'morning' | 'noon' | 'sunset' | 'night';

export interface VirtualVisitor {
  x: number;
  y: number;
  elevation: number; // Altura dos olhos em metros (default 1.65)
  angle: number;     // Ângulo de rotação em graus (0 - 360)
}

export type ToolMode = 
  | 'select' 
  | 'pan'
  | 'wall' 
  | 'mureta'
  | 'room_rect' 
  | 'door' 
  | 'door_glass'
  | 'passage'
  | 'pass_through'
  | 'window' 
  | 'furniture' 
  | 'measure';

export interface Point2D {
  x: number; // In meters
  y: number; // In meters
}

export interface FloorLevel {
  id: string;
  index: number;         // 0 = Térreo, 1 = 1º Pavimento (Superior), 2 = 2º Pavimento (Cobertura)
  name: string;          // e.g. "Térreo", "1º Andar", "2º Andar / Cobertura"
  height: number;        // Pé-direito em metros (default 2.80)
  slabThickness?: number; // Espessura da laje entre andares (default 0.15)
  elevation?: number;    // Altura acumulada a partir do solo (0m, 2.95m, etc.)
}

export interface Wall {
  id: string;
  start: Point2D;
  end: Point2D;
  thickness: number; // In meters (default 0.15)
  height: number;    // In meters (default 2.80)
  color: string;     // Hex color (default #F1F5F9)
  finishId: string;  // Finish texture/type ID (e.g. 'paint_matte', 'brick_white')
  floorIndex?: number; // Índice do pavimento / andar (0 = Térreo, 1 = 1º Andar, 2 = 2º Andar)
  isHalfWall?: boolean; // Mureta / Meia-parede (para vãos abertos, varandas, guarda-corpos)
  capFinishId?: string; // Pingadeira / Chapim / Acabamento do topo (mármore, granito, madeira)
  capColor?: string;    // Cor do topo / pingadeira
  capThickness?: number; // Espessura do topo (ex: 0.035m)
}

export type OpeningType = 
  | 'door_single' 
  | 'door_double' 
  | 'door_sliding' 
  | 'door_glass_sliding'
  | 'opening_passage'
  | 'pass_through'
  | 'window_standard' 
  | 'window_large' 
  | 'window_bathroom';

export type CountertopMaterial = 'granite' | 'marble' | 'wood' | 'concrete' | 'none';

export interface Opening {
  id: string;
  wallId: string;
  type: OpeningType;
  position: number;  // Distance along wall from start (in meters)
  width: number;     // In meters
  height: number;    // In meters
  elevation: number; // Height from floor in meters (0 for doors, ~1.0 for windows, ~0.9-1.1 for passa-pratos)
  floorIndex?: number;
  countertopMaterial?: CountertopMaterial;
  countertopColor?: string;
  countertopFinishName?: string;
  countertopLength?: number; // Comprimento da bancada em metros (ex: 1.20m, 1.50m)
  countertopDepth?: number; // Profundidade da bancada em metros (ex: 0.35m - 0.40m)
  countertopThickness?: number; // Espessura da bancada em metros (default 0.04m)
  frameColor?: string;      // Cor da esquadria / trilho / guarnição
  glassColor?: string;      // Cor/tom do vidro
  glassOpacity?: number;    // Opacidade do vidro (0.1 a 0.9)
}

export interface RoomZone {
  id: string;
  name: string;
  polygon: Point2D[];
  floorFinishId: string;
  floorColor?: string;         // Cor personalizada do piso (RGB/HEX)
  floorGloss?: 'polished' | 'satin' | 'matte'; // Brilho do piso
  wallFinishId: string;
  wallColor: string;
  areaM2: number;
  perimeterM: number;
  floorIndex?: number;
  ceilingColor?: string;       // Cor do forro/teto (Sweet Home 3D)
  showCeiling?: boolean;       // Exibir teto/forro de gesso
  height?: number;             // Pé-direito do cômodo em metros
}

export type FurnitureCategory = 
  | 'living' 
  | 'bedroom' 
  | 'kitchen' 
  | 'bathroom' 
  | 'office' 
  | 'dining'
  | 'decor' 
  | 'lighting'
  | 'appliances'
  | 'stairs'
  | 'structural'
  | 'outdoor';

export interface FurnitureCatalogItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  defaultDimensions: {
    width: number;  // X (meters)
    depth: number;  // Y (meters)
    height: number; // Z (meters)
  };
  defaultElevation: number; // Elevation from floor (meters)
  defaultColor: string;
  material: string;
  estimatedPrice: number; // BRL
  modelType: string;      // Procedural 3D mesh identifier
  iconSvg?: string;
  description: string;
}

export interface PlacedFurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  position: {
    x: number;
    y: number;
    z: number;
  };
  rotation: number; // In degrees (0 - 360)
  dimensions: {
    width: number;
    depth: number;
    height: number;
  };
  color: string;
  material: string;
  estimatedPrice: number;
  notes?: string;
  customImageUrl?: string; // Data URL Base64 da imagem/desenho importado
  customDrawingType?: 'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'decor' | 'artwork';
  customTextureFit?: 'cover' | 'repeat' | 'front_facade';
  modelUrl?: string; // URL pública ou Data URL do modelo 3D (Meshy.ai ou Blender .glb/.gltf/.obj)
  modelFormat?: 'glb' | 'gltf' | 'obj' | 'procedural';
  modelSource?: 'meshy_ai' | 'blender' | 'procedural' | 'catalog';
  meshyTaskId?: string;
  meshyStatus?: 'PENDING' | 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED';
  floorIndex?: number;
}

export interface PanoramaPoint {
  id: string;
  name: string;
  position: Point2D;
  height: number; // Eye level in meters (default 1.60)
  floorIndex?: number;
}

export interface FloorFinish {
  id: string;
  name: string;
  category: 'porcelain' | 'vinyl' | 'laminate' | 'wood' | 'marble' | 'tile' | 'concrete';
  color: string;
  texturePattern: 'grid' | 'plank' | 'chevron' | 'marble' | 'smooth' | 'pattern' | 'carrara' | 'terrazzo' | 'herringbone' | 'concrete';
  estimatedCostPerM2: number; // BRL
  description: string;
}

export interface WallFinish {
  id: string;
  name: string;
  category: 'paint' | 'brick' | 'slats' | 'marble' | 'tile' | 'concrete';
  color: string;
  texturePattern: 'smooth' | 'brick' | 'slats' | 'marble' | 'subway' | 'boiserie' | 'concrete';
  estimatedCostPerM2: number; // BRL
  description: string;
}

export interface ProjectMetrics {
  totalFloorAreaM2: number;
  totalWallAreaM2: number;
  totalPerimeterM: number;
  furnitureCount: number;
  furnitureTotalCost: number;
  flooringTotalCost: number;
  wallFinishTotalCost: number;
  totalEstimatedBudget: number;
}

export type Project3DType = 
  | 'interior_design' 
  | 'architecture' 
  | 'construction' 
  | 'commercial' 
  | 'renovation' 
  | 'standalone';

export interface Renovation3DProject {
  id: string;
  renovationId?: string; // Opcional: projeto pode ser 100% independente ou vinculado a reforma
  projectType?: Project3DType; // Tipo do projeto (interiores, arquitetura, construção, etc.)
  name: string;
  description?: string;
  walls: Wall[];
  openings: Opening[];
  rooms: RoomZone[];
  items: PlacedFurnitureItem[];
  panoramaPoints: PanoramaPoint[];
  floors?: FloorLevel[]; // Pavimentos do sobrado (Térreo, 1º Andar, 2º Andar / Cobertura)
  activeFloorIndex?: number; // Pavimento atualmente selecionado (0, 1, 2...)
  settings: {
    wallDefaultHeight: number;
    wallDefaultThickness: number;
    gridSize: number;       // Grid cell in meters (default 0.50)
    snapToGrid: boolean;
    showDimensions: boolean;
    ceilingCutout: boolean; // Dollhouse cutaway view in 3D
    showBaseboards?: boolean;
    baseboardHeight?: number;
    lightingMode?: 'day' | 'night' | 'warm';
    sunTime?: SunTimeOfDay;           // Sweet Home 3D: Posição do sol ('morning', 'noon', 'sunset', 'night')
    camera3DMode?: Camera3DMode;      // Sweet Home 3D: 'aerial' (Visão Aérea) ou 'first_person' (Visitante Virtual)
    visitor?: VirtualVisitor;          // Sweet Home 3D: Posição e orientação da pessoa na planta
    showCompass?: boolean;             // Rosa dos ventos na planta 2D
    wallCutHeight?: number;            // Altura do corte de paredes estilo maquete (ex: 1.10m)
    splitLayout?: 'horizontal' | 'vertical'; // Layout da visualização dividida 2D + 3D
    viewFloorMode?: 'all' | 'active'; // 'all' (Sobrado completo montado) ou 'active' (Apenas pavimento selecionado)
    ghostLowerFloor?: boolean;        // Exibir pavimento inferior como gabarito semitransparente na planta 2D
  };
  createdAt: string;
  updatedAt: string;
}

export type Project3D = Renovation3DProject;

/**
 * Retorna os pavimentos do projeto garantindo ao menos o pavimento Térreo
 */
export function getProjectFloors(project: Renovation3DProject): FloorLevel[] {
  if (project.floors && project.floors.length > 0) {
    return project.floors;
  }
  const defaultHeight = project.settings?.wallDefaultHeight || 2.80;
  return [
    {
      id: 'floor-0',
      index: 0,
      name: 'Térreo (Piso 1)',
      height: defaultHeight,
      slabThickness: 0.15,
      elevation: 0,
    },
  ];
}

/**
 * Recalcula as cotas de elevação acumuladas de cada pavimento
 */
export function recalculateFloorElevations(floors: FloorLevel[]): FloorLevel[] {
  let currentElevation = 0;
  return floors.map((f, idx) => {
    const elev = idx === 0 ? 0 : currentElevation;
    currentElevation += (f.height || 2.80) + (f.slabThickness || 0.15);
    return {
      ...f,
      index: idx,
      elevation: Number(elev.toFixed(3)),
    };
  });
}
