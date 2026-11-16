"use client";

import React, { useState, useRef, useEffect } from 'react';
import type { PlacedFurnitureItem, FurnitureCategory } from '@/lib/types-renovation-3d';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  Sparkles, 
  Box, 
  Layers, 
  Ruler, 
  DollarSign, 
  Check, 
  RotateCcw,
  Key,
  ExternalLink,
  Loader2,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerImportDrawingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmPlaceItem: (item: PlacedFurnitureItem) => void;
}

type ImportMode = 'meshy' | 'blender' | 'procedural';

export function PlannerImportDrawingDialog({
  open,
  onOpenChange,
  onConfirmPlaceItem,
}: PlannerImportDrawingDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modelFileInputRef = useRef<HTMLInputElement | null>(null);

  // Modo ativo: Meshy.ai (IA), Blender (Arquivo 3D) ou Procedural
  const [activeMode, setActiveMode] = useState<ImportMode>('meshy');

  // Meshy.ai API State
  const [meshyApiKey, setMeshyApiKey] = useState<string>('');
  const [showKeyInput, setShowKeyInput] = useState<boolean>(false);
  const [meshyLoading, setMeshyLoading] = useState<boolean>(false);
  const [meshyProgress, setMeshyProgress] = useState<number>(0);
  const [meshyStatusText, setMeshyStatusText] = useState<string>('');
  const [meshyTaskId, setMeshyTaskId] = useState<string | null>(null);

  // 3D Model State (GLB / GLTF / OBJ de Meshy ou Blender)
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [modelFormat, setModelFormat] = useState<'glb' | 'gltf' | 'obj' | 'procedural'>('glb');
  const [modelFileName, setModelFileName] = useState<string>('');
  const [modelFileSize, setModelFileSize] = useState<string>('');

  // Imagem 2D / Desenho
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [name, setName] = useState<string>('Sofá Sob Medida');
  const [category, setCategory] = useState<FurnitureCategory>('living');
  const [drawingType, setDrawingType] = useState<'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'artwork'>('sofa');

  // Dimensões em metros (Escala métrica 1:1)
  const [width, setWidth] = useState<number>(2.20);
  const [depth, setDepth] = useState<number>(0.95);
  const [height, setHeight] = useState<number>(0.85);
  const [elevation, setElevation] = useState<number>(0.0);
  const [estimatedPrice, setEstimatedPrice] = useState<number>(3500);

  // Carregar API Key salva no navegador
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedKey = localStorage.getItem('financaszen_meshy_api_key');
      if (savedKey) {
        setMeshyApiKey(savedKey);
      }
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setMeshyApiKey(key);
    if (typeof window !== 'undefined') {
      localStorage.setItem('financaszen_meshy_api_key', key.trim());
    }
    toast({
      title: 'Chave Salva',
      description: 'Chave da Meshy.ai configurada no seu navegador.',
    });
    setShowKeyInput(false);
  };

  // Upload de Imagem (para Meshy.ai ou Procedural)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Formato inválido',
        description: 'Selecione uma imagem PNG, JPG ou WebP.',
      });
      return;
    }

    setImageFileName(file.name);
    // Limpar modelo anterior ao trocar imagem
    setModelUrl(null);
    setMeshyProgress(0);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);

      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

        if (ratio >= 1.4) {
          setDrawingType('sofa');
          setName(cleanName.toLowerCase().includes('sofa') ? cleanName : `Sofá ${cleanName}`);
          setCategory('living');
          setWidth(2.20);
          setDepth(0.95);
          setHeight(0.85);
          setEstimatedPrice(3500);
        } else if (ratio >= 1.05) {
          setDrawingType('table');
          setName(cleanName.toLowerCase().includes('mesa') ? cleanName : `Mesa ${cleanName}`);
          setCategory('dining');
          setWidth(1.80);
          setDepth(0.90);
          setHeight(0.75);
          setEstimatedPrice(2800);
        } else if (ratio <= 0.7) {
          setDrawingType('cabinet');
          setName(cleanName.toLowerCase().includes('armario') ? cleanName : `Armário ${cleanName}`);
          setCategory('bedroom');
          setWidth(1.20);
          setDepth(0.55);
          setHeight(2.10);
          setEstimatedPrice(2400);
        } else {
          setDrawingType('chair');
          setName(cleanName.toLowerCase().includes('poltrona') ? cleanName : `Poltrona ${cleanName}`);
          setCategory('living');
          setWidth(0.85);
          setDepth(0.80);
          setHeight(0.80);
          setEstimatedPrice(1600);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Upload de Arquivo 3D (Blender .glb, .gltf, .obj)
  const handleModelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf' && ext !== 'obj') {
      toast({
        variant: 'destructive',
        title: 'Formato 3D não suportado',
        description: 'Selecione um arquivo 3D exportado do Blender (.glb, .gltf ou .obj).',
      });
      return;
    }

    setModelFileName(file.name);
    setModelFormat(ext === 'obj' ? 'obj' : 'glb');
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    setModelFileSize(`${sizeMb} MB`);

    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setModelUrl(dataUrl);

      toast({
        title: 'Modelo 3D Carregado',
        description: `Arquivo ${file.name} pronto para posicionar no ambiente.`,
      });
    };
    reader.readAsDataURL(file);
  };

  // Geração 3D com IA (Meshy.ai)
  const handleGenerateWithMeshy = async () => {
    if (!imageUrl) {
      toast({
        variant: 'destructive',
        title: 'Selecione uma imagem',
        description: 'Faça upload da imagem ou desenho do móvel primeiro.',
      });
      return;
    }

    setMeshyLoading(true);
    setMeshyProgress(8);
    setMeshyStatusText('Iniciando pipeline de IA na Meshy.ai...');

    try {
      const createRes = await fetch('/api/3d-ai/meshy/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          apiKey: meshyApiKey,
          enablePbr: true,
          aiModel: 'meshy-4',
        }),
      });

      const createData = await createRes.json();
      if (!createRes.ok || !createData.taskId) {
        throw new Error(createData.error || 'Falha ao iniciar geração 3D.');
      }

      const taskId = createData.taskId;
      setMeshyTaskId(taskId);
      setMeshyProgress(20);
      setMeshyStatusText('Analisando geometria da imagem...');

      // Polling de status a cada 3.5 segundos
      let attempts = 0;
      const interval = setInterval(async () => {
        attempts++;
        try {
          const statusRes = await fetch(
            `/api/3d-ai/meshy/status?taskId=${encodeURIComponent(taskId)}&apiKey=${encodeURIComponent(meshyApiKey)}`
          );
          const statusData = await statusRes.json();

          if (statusData.status === 'IN_PROGRESS' || statusData.status === 'PENDING') {
            const currentProg = Math.max(25, Math.min(95, statusData.progress || (20 + attempts * 4)));
            setMeshyProgress(currentProg);
            if (currentProg < 50) {
              setMeshyStatusText('Modelando malha volumétrica 3D...');
            } else if (currentProg < 80) {
              setMeshyStatusText('Gerando mapas de textura PBR e relevo...');
            } else {
              setMeshyStatusText('Otimizando malha poligonal para WebGL...');
            }
          } else if (statusData.status === 'SUCCEEDED' && statusData.modelUrls?.glb) {
            clearInterval(interval);
            setMeshyProgress(100);
            setMeshyStatusText('Modelo 3D concluído com sucesso!');
            setModelUrl(statusData.modelUrls.glb);
            setModelFormat('glb');
            setMeshyLoading(false);

            toast({
              title: 'Modelo 3D Criado com Sucesso! ✨',
              description: 'A IA concluiu a modelagem 3D. Ajuste as medidas e posicione no projeto.',
            });
          } else if (statusData.status === 'FAILED') {
            clearInterval(interval);
            setMeshyLoading(false);
            toast({
              variant: 'destructive',
              title: 'Geração falhou',
              description: statusData.error || 'Ocorreu um erro no processamento da IA.',
            });
          }

          if (attempts > 80) { // Timeout de ~4.5 min
            clearInterval(interval);
            setMeshyLoading(false);
            toast({
              variant: 'destructive',
              title: 'Tempo limite excedido',
              description: 'A geração demorou mais que o esperado. Tente novamente.',
            });
          }
        } catch (e: any) {
          console.error('Erro no polling:', e);
        }
      }, 3500);

    } catch (err: any) {
      setMeshyLoading(false);
      toast({
        variant: 'destructive',
        title: 'Erro ao gerar modelo 3D',
        description: err.message || 'Verifique sua chave da Meshy.ai ou tente novamente.',
      });
      setShowKeyInput(true);
    }
  };

  // Preset rápido de tipo para procedural
  const handleSelectType = (type: 'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'artwork') => {
    setDrawingType(type);
    const isGenericName = !name || name.includes('Móvel') || name.startsWith('IMG') || name.startsWith('Foto');

    if (type === 'sofa') {
      if (isGenericName) setName('Sofá Modular Confort');
      setCategory('living');
      setWidth(2.20);
      setDepth(0.95);
      setHeight(0.85);
      setElevation(0);
    } else if (type === 'chair') {
      if (isGenericName) setName('Poltrona de Design');
      setCategory('living');
      setWidth(0.85);
      setDepth(0.80);
      setHeight(0.80);
      setElevation(0);
    } else if (type === 'table') {
      if (isGenericName) setName('Mesa de Jantar');
      setCategory('dining');
      setWidth(1.80);
      setDepth(0.90);
      setHeight(0.75);
      setElevation(0);
    } else if (type === 'cabinet') {
      if (isGenericName) setName('Armário / Marcenaria');
      setCategory('bedroom');
      setWidth(1.60);
      setDepth(0.55);
      setHeight(2.20);
      setElevation(0);
    } else if (type === 'bed') {
      if (isGenericName) setName('Cama Queen Estofada');
      setCategory('bedroom');
      setWidth(1.60);
      setDepth(2.00);
      setHeight(1.10);
      setElevation(0);
    } else if (type === 'artwork') {
      if (isGenericName) setName('Quadro Decorativo');
      setCategory('decor');
      setWidth(1.20);
      setDepth(0.05);
      setHeight(0.80);
      setElevation(1.20);
    }
  };

  // Confirmar e iniciar posicionamento no ambiente
  const handleConfirm = () => {
    if (!modelUrl && !imageUrl) {
      toast({
        variant: 'destructive',
        title: 'Nenhum móvel selecionado',
        description: 'Faça upload de uma imagem ou de um arquivo 3D antes de prosseguir.',
      });
      return;
    }

    const itemToPlace: PlacedFurnitureItem = {
      id: '',
      catalogId: `custom_${activeMode}_${Date.now()}`,
      name: name.trim() || 'Móvel Personalizado',
      category,
      position: { x: 3.0, y: 2.0, z: elevation },
      rotation: 0,
      dimensions: {
        width: Math.max(0.1, Math.round(width * 100) / 100),
        depth: Math.max(0.1, Math.round(depth * 100) / 100),
        height: Math.max(0.1, Math.round(height * 100) / 100),
      },
      color: '#CBD5E1',
      material: drawingType === 'artwork' ? 'glass' : drawingType === 'table' ? 'wood' : 'fabric',
      estimatedPrice: Number(estimatedPrice) || 0,
      notes: activeMode === 'meshy' 
        ? 'Modelo 3D gerado com IA (Meshy.ai)' 
        : activeMode === 'blender' 
        ? `Modelo 3D exportado do Blender: ${modelFileName}` 
        : `Desenho procedural: ${imageFileName}`,
      customImageUrl: imageUrl || undefined,
      customDrawingType: drawingType,
      customTextureFit: drawingType === 'artwork' ? 'front_facade' : 'cover',
      modelUrl: modelUrl || undefined,
      modelFormat: modelFormat || (modelUrl ? 'glb' : 'procedural'),
      modelSource: activeMode === 'meshy' ? 'meshy_ai' : activeMode === 'blender' ? 'blender' : 'procedural',
      meshyTaskId: meshyTaskId || undefined,
    };

    onConfirmPlaceItem(itemToPlace);
    onOpenChange(false);

    toast({
      title: 'Móvel Pronto para Inserção',
      description: 'Clique na planta baixa ou no ambiente 3D para posicioná-lo no local desejado.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-slate-100 max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            Modelagem 3D Avançada (Blender & Meshy.ai)
          </div>
          <DialogTitle className="text-xl font-bold">Importar & Modelar Móveis em 3D</DialogTitle>
          <DialogDescription className="text-xs text-slate-400">
            Crie modelos 3D volumétricos a partir de imagens via IA (Meshy.ai), importe arquivos (.glb/.obj) do Blender ou utilize o modelador arquitetônico.
          </DialogDescription>
        </DialogHeader>

        {/* SELETOR DE MODO */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-950/80 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveMode('meshy')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
              activeMode === 'meshy'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>IA Meshy.ai</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('blender')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
              activeMode === 'blender'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span>Blender (.glb/.obj)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('procedural')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
              activeMode === 'procedural'
                ? 'bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-lg shadow-sky-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Modelador Procedural</span>
          </button>
        </div>

        <div className="space-y-5 pt-1">
          {/* ======================= MODO 1: MESHY.AI ======================= */}
          {activeMode === 'meshy' && (
            <div className="space-y-4">
              {/* Configuração da Chave da Meshy */}
              <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-hidden text-xs">
                  <Key className="h-4 w-4 text-purple-400 shrink-0" />
                  <span className="text-slate-300">
                    Chave Meshy.ai: {meshyApiKey ? '••••••••' + meshyApiKey.slice(-4) : 'Não configurada (opcional se houver no servidor)'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] text-purple-300 hover:text-purple-200 hover:bg-purple-900/40"
                    onClick={() => setShowKeyInput(!showKeyInput)}
                  >
                    {showKeyInput ? 'Fechar' : 'Configurar Chave'}
                  </Button>
                  <a
                    href="https://www.meshy.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-sky-400"
                  >
                    Obter Chave <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {showKeyInput && (
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex gap-2">
                  <Input
                    type="password"
                    placeholder="Cole sua chave da API (ex: msy_...)"
                    value={meshyApiKey}
                    onChange={(e) => setMeshyApiKey(e.target.value)}
                    className="h-8 text-xs bg-slate-900 border-slate-700"
                  />
                  <Button
                    size="sm"
                    className="h-8 text-xs bg-purple-600 hover:bg-purple-500 text-white"
                    onClick={() => handleSaveApiKey(meshyApiKey)}
                  >
                    Salvar
                  </Button>
                </div>
              )}

              {/* Upload da Imagem para a IA */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageFileChange}
                accept="image/*"
                className="hidden"
              />

              {!imageUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-purple-500/40 hover:border-purple-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-purple-950/10 hover:bg-purple-950/25 text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-200">
                    Selecione a foto ou desenho do móvel
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Aceita fotos de sofás, poltronas, mesas ou desenhos (PNG, JPG, WebP). A IA gerará a malha 3D completa com texturas PBR.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-600 shrink-0 bg-slate-950 flex items-center justify-center">
                        <img src={imageUrl} alt="Desenho" className="object-contain w-full h-full" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-white block truncate max-w-xs">{imageFileName}</span>
                        <Badge variant="outline" className="text-[10px] border-purple-500/40 text-purple-300 mt-1">
                          Imagem Carregada
                        </Badge>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      Trocar Foto
                    </Button>
                  </div>

                  {/* Estado de Geração da IA */}
                  {modelUrl ? (
                    <div className="p-3 bg-green-950/40 border border-green-500/40 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-green-300 font-semibold">
                        <Check className="h-4 w-4" />
                        Modelo 3D Gerado com IA (GLB PBR Real)
                      </div>
                      <Badge className="bg-green-600 text-white text-[10px]">100% Pronto</Badge>
                    </div>
                  ) : meshyLoading ? (
                    <div className="p-4 bg-purple-950/40 border border-purple-500/40 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-purple-300 font-semibold">
                          <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                          <span>{meshyStatusText}</span>
                        </div>
                        <span className="font-mono font-bold text-purple-400">{meshyProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-500 rounded-full"
                          style={{ width: `${meshyProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <Button
                      onClick={handleGenerateWithMeshy}
                      className="w-full h-10 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      Gerar Modelo 3D com IA (Meshy.ai)
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================= MODO 2: BLENDER (.GLB/.OBJ) ======================= */}
          {activeMode === 'blender' && (
            <div className="space-y-4">
              <input
                type="file"
                ref={modelFileInputRef}
                onChange={handleModelFileChange}
                accept=".glb,.gltf,.obj"
                className="hidden"
              />

              {!modelUrl ? (
                <div
                  onClick={() => modelFileInputRef.current?.click()}
                  className="border-2 border-dashed border-orange-500/40 hover:border-orange-400 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-orange-950/10 hover:bg-orange-950/25 text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                    <Box className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-200">
                    Clique ou arraste um arquivo 3D exportado do Blender
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Formatos aceitos: <strong>.glb</strong> (recomendado), <strong>.gltf</strong> ou <strong>.obj</strong>. O modelo será escalado automaticamente em escala métrica 1:1.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
                      <FileCode className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block truncate max-w-sm">{modelFileName}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="bg-orange-600 text-white text-[10px] uppercase font-mono">
                          {modelFormat}
                        </Badge>
                        {modelFileSize && (
                          <span className="text-[11px] text-slate-400">{modelFileSize}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => modelFileInputRef.current?.click()}
                    className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    Trocar Arquivo 3D
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* ======================= MODO 3: MODELADOR PROCEDURAL ======================= */}
          {activeMode === 'procedural' && (
            <div className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageFileChange}
                accept="image/*"
                className="hidden"
              />

              {!imageUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-sky-500/40 hover:border-sky-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-sky-950/10 hover:bg-sky-950/25 text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <Upload className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-200">
                    Selecione o desenho ou foto do móvel
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Gera a geometria volumétrica arquitetônica paramétrica com pernas cônicas, almofadas macias e projeção frontal.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-600 shrink-0 bg-slate-950 flex items-center justify-center">
                      <img src={imageUrl} alt="Desenho" className="object-contain w-full h-full" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-white block truncate max-w-xs">{imageFileName}</span>
                      <Badge variant="outline" className="text-[10px] border-sky-500/40 text-sky-300 mt-1">
                        Desenho Carregado
                      </Badge>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    Trocar Imagem
                  </Button>
                </div>
              )}

              {/* Tipo de móvel procedural */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-300">Tipo de Estrutura Arquitetônica:</Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { id: 'sofa', label: 'Sofá', icon: '🛋️' },
                    { id: 'chair', label: 'Poltrona', icon: '🪑' },
                    { id: 'table', label: 'Mesa', icon: '🪑' },
                    { id: 'cabinet', label: 'Armário', icon: '🚪' },
                    { id: 'bed', label: 'Cama', icon: '🛏️' },
                    { id: 'artwork', label: 'Quadro', icon: '🖼️' },
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectType(t.id as any)}
                      className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                        drawingType === t.id
                          ? 'bg-sky-600 border-sky-400 text-white shadow-lg'
                          : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="text-base">{t.icon}</span>
                      <span className="text-[11px] font-semibold">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DADOS GERAIS DO MÓVEL (NOME E PREÇO) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/80">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-300">Nome do Móvel:</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                className="h-9 bg-slate-800 border-slate-700 text-xs text-white"
                placeholder="Ex: Sofá Living Bouclé 3 Lugares"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-300">Custo Estimado (R$):</Label>
              <Input
                type="number"
                value={estimatedPrice}
                onChange={e => setEstimatedPrice(Number(e.target.value))}
                className="h-9 bg-slate-800 border-slate-700 text-xs text-white"
                placeholder="R$ 3500"
              />
            </div>
          </div>

          {/* MEDIDAS MÉTRICAS REAIS (ESCALA 1:1 NO AMBIENTE) */}
          <div className="p-4 bg-slate-800/50 border border-slate-700/80 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-slate-700/60">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-sky-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Escala Métrica Real no Ambiente 3D
                </h4>
              </div>
              <span className="text-[10px] text-slate-400">Escala 1:1 (metros)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Largura */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Largura (X):</span>
                  <span className="font-bold font-mono text-sky-400">{width.toFixed(2)} m</span>
                </div>
                <Slider
                  min={0.30}
                  max={4.00}
                  step={0.05}
                  value={[width]}
                  onValueChange={val => setWidth(val[0])}
                />
              </div>

              {/* Profundidade */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Profundidade (Y):</span>
                  <span className="font-bold font-mono text-sky-400">{depth.toFixed(2)} m</span>
                </div>
                <Slider
                  min={0.30}
                  max={3.00}
                  step={0.05}
                  value={[depth]}
                  onValueChange={val => setDepth(val[0])}
                />
              </div>

              {/* Altura */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Altura (Z):</span>
                  <span className="font-bold font-mono text-sky-400">{height.toFixed(2)} m</span>
                </div>
                <Slider
                  min={0.20}
                  max={3.00}
                  step={0.05}
                  value={[height]}
                  onValueChange={val => setHeight(val[0])}
                />
              </div>
            </div>
          </div>

          {/* BOTÕES DE AÇÃO */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs h-9"
            >
              Cancelar
            </Button>

            <Button
              onClick={handleConfirm}
              disabled={meshyLoading || (!imageUrl && !modelUrl)}
              className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs h-9 px-5 shadow-lg shadow-sky-500/20"
            >
              {modelUrl ? 'Posicionar Modelo 3D no Ambiente' : 'Posicionar Móvel no Ambiente'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
