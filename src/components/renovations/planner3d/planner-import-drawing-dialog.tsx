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
  Image as ImageIcon,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerImportDrawingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmPlaceItem: (item: PlacedFurnitureItem) => void;
}

type ImportMode = 'blender' | 'meshy';

export function PlannerImportDrawingDialog({
  open,
  onOpenChange,
  onConfirmPlaceItem,
}: PlannerImportDrawingDialogProps) {
  const { toast } = useToast();
  const blenderFileInputRef = useRef<HTMLInputElement | null>(null);
  const meshyFileInputRef = useRef<HTMLInputElement | null>(null);

  // Modo ativo: Blender (Padrão, aceita imagens e .glb/.obj) ou Meshy.ai (Nuvem com IA)
  const [activeMode, setActiveMode] = useState<ImportMode>('blender');

  // Meshy.ai API State
  const [meshyApiKey, setMeshyApiKey] = useState<string>('');
  const [showKeyInput, setShowKeyInput] = useState<boolean>(false);
  const [meshyLoading, setMeshyLoading] = useState<boolean>(false);
  const [meshyProgress, setMeshyProgress] = useState<number>(0);
  const [meshyStatusText, setMeshyStatusText] = useState<string>('');
  const [meshyTaskId, setMeshyTaskId] = useState<string | null>(null);
  const [showKeyRequiredAlert, setShowKeyRequiredAlert] = useState<boolean>(false);

  // 3D Model State (GLB / GLTF / OBJ de Meshy ou Blender)
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [modelFormat, setModelFormat] = useState<'glb' | 'gltf' | 'obj' | 'procedural'>('glb');
  const [modelFileName, setModelFileName] = useState<string>('');
  const [modelFileSize, setModelFileSize] = useState<string>('');

  // Imagem 2D / Desenho / Foto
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
    setShowKeyRequiredAlert(false);
  };

  // Upload no Modo Blender: Aceita Imagens (PNG, JPG, WebP) OU Arquivos 3D (.glb, .gltf, .obj)
  const handleBlenderFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    const is3D = ext === 'glb' || ext === 'gltf' || ext === 'obj';
    const isImg = file.type.startsWith('image/') || ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp' || ext === 'svg';

    if (!is3D && !isImg) {
      toast({
        variant: 'destructive',
        title: 'Formato não suportado',
        description: 'Selecione uma imagem (PNG, JPG, WebP) ou arquivo 3D (.glb, .gltf, .obj).',
      });
      return;
    }

    if (is3D) {
      // Arquivo 3D (.glb / .gltf / .obj)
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
        setImageUrl(null);

        toast({
          title: 'Arquivo 3D Blender Carregado',
          description: `${file.name} pronto para inserção no ambiente.`,
        });
      };
      reader.readAsDataURL(file);
    } else {
      // Imagem de Móvel (PNG, JPG, WebP) para Modelagem 3D Blender
      setImageFileName(file.name);
      setModelUrl(null);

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

          toast({
            title: 'Imagem Carregada para o Blender',
            description: 'Modelagem 3D volumétrica ativada com proporções reais.',
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload no Modo Meshy.ai (apenas imagens)
  const handleMeshyImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Formato inválido',
        description: 'Selecione uma imagem PNG, JPG ou WebP para a IA.',
      });
      return;
    }

    setImageFileName(file.name);
    setModelUrl(null);
    setMeshyProgress(0);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);

      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    };
    reader.readAsDataURL(file);
  };

  // Disparo da IA Meshy.ai
  const handleGenerateWithMeshy = async () => {
    if (!imageUrl) {
      toast({
        variant: 'destructive',
        title: 'Selecione uma imagem',
        description: 'Faça upload da imagem ou desenho do móvel primeiro.',
      });
      return;
    }

    // Se o usuário não tem chave da Meshy e quer gerar na nuvem
    if (!meshyApiKey.trim()) {
      setShowKeyRequiredAlert(true);
      setShowKeyInput(true);
      return;
    }

    setMeshyLoading(true);
    setMeshyProgress(8);
    setMeshyStatusText('Iniciando pipeline de IA na Meshy.ai...');
    setShowKeyRequiredAlert(false);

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

          if (attempts > 80) {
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
        title: 'Erro na API Meshy.ai',
        description: err.message || 'Verifique sua chave da Meshy.ai ou use o Motor Blender.',
      });
      setShowKeyInput(true);
    }
  };

  // Alternar rapidamente para o Blender com a imagem já carregada
  const handleSwitchToBlender = () => {
    setActiveMode('blender');
    setShowKeyRequiredAlert(false);
    toast({
      title: 'Modo Blender Ativado',
      description: 'Sua imagem será modelada em 3D diretamente pelo motor Blender sem exigir chave de API.',
    });
  };

  // Presets de tipo
  const handleSelectType = (type: 'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'artwork') => {
    setDrawingType(type);
    const isGeneric = !name || name.includes('Móvel') || name.startsWith('IMG') || name.startsWith('Foto');

    if (type === 'sofa') {
      if (isGeneric) setName('Sofá Modular Confort');
      setCategory('living');
      setWidth(2.20);
      setDepth(0.95);
      setHeight(0.85);
      setElevation(0);
    } else if (type === 'chair') {
      if (isGeneric) setName('Poltrona de Design');
      setCategory('living');
      setWidth(0.85);
      setDepth(0.80);
      setHeight(0.80);
      setElevation(0);
    } else if (type === 'table') {
      if (isGeneric) setName('Mesa de Jantar');
      setCategory('dining');
      setWidth(1.80);
      setDepth(0.90);
      setHeight(0.75);
      setElevation(0);
    } else if (type === 'cabinet') {
      if (isGeneric) setName('Armário / Marcenaria');
      setCategory('bedroom');
      setWidth(1.60);
      setDepth(0.55);
      setHeight(2.20);
      setElevation(0);
    } else if (type === 'bed') {
      if (isGeneric) setName('Cama Queen Estofada');
      setCategory('bedroom');
      setWidth(1.60);
      setDepth(2.00);
      setHeight(1.10);
      setElevation(0);
    } else if (type === 'artwork') {
      if (isGeneric) setName('Quadro Decorativo');
      setCategory('decor');
      setWidth(1.20);
      setDepth(0.05);
      setHeight(0.80);
      setElevation(1.20);
    }
  };

  // Confirmar e posicionar no ambiente
  const handleConfirm = () => {
    if (!modelUrl && !imageUrl) {
      toast({
        variant: 'destructive',
        title: 'Nenhum móvel selecionado',
        description: 'Faça upload de uma imagem ou arquivo 3D antes de prosseguir.',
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
      notes: activeMode === 'meshy' && modelUrl
        ? 'Modelo 3D gerado com IA (Meshy.ai)'
        : modelUrl
        ? `Modelo 3D Blender (.glb/.obj): ${modelFileName}`
        : `Modelagem 3D Blender a partir de imagem: ${imageFileName}`,
      customImageUrl: imageUrl || undefined,
      customDrawingType: drawingType,
      customTextureFit: drawingType === 'artwork' ? 'front_facade' : 'cover',
      modelUrl: modelUrl || undefined,
      modelFormat: modelFormat || (modelUrl ? 'glb' : 'procedural'),
      modelSource: activeMode === 'meshy' ? 'meshy_ai' : 'blender',
      meshyTaskId: meshyTaskId || undefined,
    };

    onConfirmPlaceItem(itemToPlace);
    onOpenChange(false);

    toast({
      title: 'Móvel Pronto para Inserção',
      description: 'Clique no ambiente ou na planta baixa para posicionar o móvel.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-slate-100 max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-orange-400 text-xs font-semibold uppercase tracking-wider">
            <Box className="h-4 w-4" />
            Modelador 3D de Móveis (Blender & Meshy.ai)
          </div>
          <DialogTitle className="text-xl font-bold">Importar & Modelar Móveis em 3D</DialogTitle>
          <DialogDescription className="text-xs text-slate-400">
            Use o motor Blender (aceita fotos, desenhos e arquivos .glb/.obj) ou a IA generativa Meshy.ai para renderizar em 3D no ambiente.
          </DialogDescription>
        </DialogHeader>

        {/* SELETOR DE MODO: BLENDER (PRINCIPAL) vs MESHY.AI */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950/80 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveMode('blender')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
              activeMode === 'blender'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Box className="h-4 w-4" />
            <span>Motor Blender (Imagens & Arquivos .glb)</span>
            <Badge className="bg-orange-950/60 text-orange-200 text-[9px] border-orange-500/40 ml-1">
              Grátis / Direto
            </Badge>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('meshy')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
              activeMode === 'meshy'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>IA Meshy.ai (Nuvem)</span>
          </button>
        </div>

        <div className="space-y-4 pt-1">
          {/* ======================= MODO BLENDER: ACEITA IMAGEM E ARQUIVO 3D ======================= */}
          {activeMode === 'blender' && (
            <div className="space-y-4">
              <input
                type="file"
                ref={blenderFileInputRef}
                onChange={handleBlenderFileChange}
                accept="image/*,.glb,.gltf,.obj"
                className="hidden"
              />

              {!imageUrl && !modelUrl ? (
                <div
                  onClick={() => blenderFileInputRef.current?.click()}
                  className="border-2 border-dashed border-orange-500/50 hover:border-orange-400 rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition bg-orange-950/15 hover:bg-orange-950/30 text-center group"
                >
                  <div className="w-14 h-14 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center mb-3 group-hover:scale-110 transition border border-orange-500/20">
                    <Box className="h-7 w-7" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-100">
                    Clique ou arraste a FOTO / DESENHO do móvel ou Arquivo 3D (.glb/.obj)
                  </h4>
                  <p className="text-xs text-slate-300 max-w-md mt-1.5 leading-relaxed">
                    Aceita <strong>fotos de sofás, croquis, desenhos (PNG, JPG, WebP)</strong> ou arquivos 3D exportados do Blender (<strong>.glb, .gltf, .obj</strong>).
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">PNG / JPG</span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">WebP / SVG</span>
                    <span className="text-[10px] bg-orange-900/60 text-orange-200 px-2 py-0.5 rounded border border-orange-700/50">.GLB / .GLTF</span>
                    <span className="text-[10px] bg-orange-900/60 text-orange-200 px-2 py-0.5 rounded border border-orange-700/50">.OBJ</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {imageUrl ? (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-600 shrink-0 bg-slate-950 flex items-center justify-center">
                          <img src={imageUrl} alt="Desenho" className="object-contain w-full h-full" />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
                          <FileCode className="h-8 w-8" />
                        </div>
                      )}

                      <div className="truncate">
                        <span className="text-xs font-bold text-white block truncate">
                          {modelFileName || imageFileName}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          {modelUrl ? (
                            <Badge className="bg-orange-600 text-white text-[10px] uppercase font-mono">
                              Arquivo 3D {modelFormat} ({modelFileSize})
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-600/90 text-white text-[10px]">
                              <Check className="h-3 w-3 mr-1" /> Imagem no Motor 3D Blender
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => blenderFileInputRef.current?.click()}
                      className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                    >
                      Trocar Imagem / Arquivo
                    </Button>
                  </div>

                  {/* Se for imagem, exibe seletor de tipo de geometria 3D Blender */}
                  {imageUrl && (
                    <div className="space-y-2 pt-2 border-t border-slate-700/60">
                      <Label className="text-xs font-semibold text-slate-300">
                        Estrutura 3D do Móvel (Motor Blender):
                      </Label>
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
                                ? 'bg-orange-600 border-orange-400 text-white shadow-lg'
                                : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span className="text-base">{t.icon}</span>
                            <span className="text-[11px] font-semibold">{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================= MODO MESHY.AI ======================= */}
          {activeMode === 'meshy' && (
            <div className="space-y-4">
              {/* Aviso caso não tenha chave */}
              {showKeyRequiredAlert && (
                <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl space-y-2">
                  <div className="flex items-start gap-2 text-xs text-amber-200">
                    <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Chave de API da Meshy.ai não configurada</p>
                      <p className="text-slate-300 text-[11px] mt-0.5">
                        A Meshy.ai é um serviço de nuvem que exige chave de API. Se você não tem chave agora, pode modelar <strong>instantaneamente e de graça com o Motor Blender</strong>!
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      onClick={handleSwitchToBlender}
                      className="h-7 text-xs bg-orange-600 hover:bg-orange-500 text-white font-semibold"
                    >
                      <Box className="h-3.5 w-3.5 mr-1" />
                      Usar Motor Blender Agora (Grátis)
                    </Button>
                    <a
                      href="https://www.meshy.ai"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2"
                    >
                      Criar conta na Meshy.ai <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Barra de Status da Chave */}
              <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-hidden text-xs">
                  <Key className="h-4 w-4 text-purple-400 shrink-0" />
                  <span className="text-slate-300">
                    Chave Meshy.ai: {meshyApiKey ? '••••••••' + meshyApiKey.slice(-4) : 'Não informada'}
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

              <input
                type="file"
                ref={meshyFileInputRef}
                onChange={handleMeshyImageChange}
                accept="image/*"
                className="hidden"
              />

              {!imageUrl ? (
                <div
                  onClick={() => meshyFileInputRef.current?.click()}
                  className="border-2 border-dashed border-purple-500/40 hover:border-purple-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-purple-950/10 hover:bg-purple-950/25 text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-200">
                    Selecione a foto ou desenho para a IA
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    A IA Meshy.ai converterá a imagem em um modelo 3D GLB completo com texturas PBR.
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
                          Imagem Pronta para IA
                        </Badge>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => meshyFileInputRef.current?.click()}
                      className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      Trocar Foto
                    </Button>
                  </div>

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
                    <div className="flex gap-2">
                      <Button
                        onClick={handleGenerateWithMeshy}
                        className="flex-1 h-10 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20"
                      >
                        <Sparkles className="h-4 w-4 mr-2" />
                        Gerar Modelo 3D com IA (Meshy.ai)
                      </Button>

                      <Button
                        onClick={handleSwitchToBlender}
                        variant="outline"
                        className="h-10 text-xs border-orange-500/40 text-orange-300 bg-orange-950/20 hover:bg-orange-950/40"
                      >
                        <Box className="h-4 w-4 mr-1.5" />
                        Usar Blender (Sem Chave)
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* DADOS GERAIS DO MÓVEL (NOME E PREÇO) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/80">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-300">Identificação do Móvel:</Label>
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
                <Ruler className="h-4 w-4 text-orange-400" />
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
                  <span className="font-bold font-mono text-orange-400">{width.toFixed(2)} m</span>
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
                  <span className="font-bold font-mono text-orange-400">{depth.toFixed(2)} m</span>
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
                  <span className="font-bold font-mono text-orange-400">{height.toFixed(2)} m</span>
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
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold text-xs h-9 px-5 shadow-lg shadow-orange-500/20"
            >
              {modelUrl ? 'Posicionar Modelo 3D no Ambiente' : 'Posicionar Móvel 3D no Ambiente'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
