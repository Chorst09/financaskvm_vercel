"use client";

import React, { useState, useRef } from 'react';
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
  Sofa, 
  Image as ImageIcon, 
  Ruler, 
  DollarSign, 
  Check, 
  RotateCcw,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerImportDrawingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmPlaceItem: (item: PlacedFurnitureItem) => void;
}

export function PlannerImportDrawingDialog({
  open,
  onOpenChange,
  onConfirmPlaceItem,
}: PlannerImportDrawingDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Form State
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [name, setName] = useState<string>('Móvel Personalizado');
  const [category, setCategory] = useState<FurnitureCategory>('living');
  const [drawingType, setDrawingType] = useState<'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'artwork'>('sofa');

  // Dimensões em metros
  const [width, setWidth] = useState<number>(2.20);
  const [depth, setDepth] = useState<number>(0.95);
  const [height, setHeight] = useState<number>(0.85);
  const [elevation, setElevation] = useState<number>(0.0);
  const [estimatedPrice, setEstimatedPrice] = useState<number>(3200);

  // Processar arquivo de imagem
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Formato inválido',
        description: 'Por favor, selecione um arquivo de imagem (PNG, JPG, SVG, WebP).',
      });
      return;
    }

    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);

      // Carregar imagem para inferir proporção e sugerir dimensões adequadas
      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        // Nome sugerido a partir do arquivo
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));

        // Inferência inteligente de tipo e medidas com base na proporção da imagem
        if (ratio >= 1.6) {
          // Larga -> Sugere Sofá 3 lugares
          setDrawingType('sofa');
          setCategory('living');
          setWidth(2.20);
          setDepth(0.95);
          setHeight(0.85);
          setElevation(0);
          setEstimatedPrice(3500);
        } else if (ratio >= 1.1) {
          // Horizontal suave -> Sugere Mesa ou Sofá 2 lugares
          setDrawingType('sofa');
          setCategory('living');
          setWidth(1.80);
          setDepth(0.90);
          setHeight(0.80);
          setElevation(0);
          setEstimatedPrice(2800);
        } else if (ratio <= 0.7) {
          // Alta / Vertical -> Sugere Armário ou Quadro Vertical
          setDrawingType('cabinet');
          setCategory('bedroom');
          setWidth(1.20);
          setDepth(0.55);
          setHeight(2.10);
          setElevation(0);
          setEstimatedPrice(2400);
        } else {
          // Quadrada -> Sugere Poltrona ou Quadro de Parede
          setDrawingType('chair');
          setCategory('living');
          setWidth(0.90);
          setDepth(0.85);
          setHeight(0.80);
          setElevation(0);
          setEstimatedPrice(1600);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Preset rápido de tipo
  const handleSelectType = (type: 'sofa' | 'chair' | 'table' | 'cabinet' | 'bed' | 'artwork') => {
    setDrawingType(type);
    const isGenericName = !name || name === 'Móvel Personalizado' || name.startsWith('IMG') || name.startsWith('Foto') || name.startsWith('WhatsApp');

    if (type === 'sofa') {
      if (isGenericName) setName('Sofá Personalizado');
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
      if (isGenericName) setName('Mesa Sob Medida');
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
      if (isGenericName) setName('Cama Estofada');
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
      setElevation(1.20); // Pendurado na parede
    }
  };

  // Confirmar e iniciar posicionamento no ambiente
  const handleConfirm = () => {
    if (!imageUrl) {
      toast({
        variant: 'destructive',
        title: 'Selecione uma imagem',
        description: 'Faça upload do desenho ou foto do móvel antes de prosseguir.',
      });
      return;
    }

    const itemToPlace: PlacedFurnitureItem = {
      id: '', // será gerado pelo canvas ao posicionar
      catalogId: `custom_import_${Date.now()}`,
      name: name.trim() || (drawingType === 'sofa' ? 'Sofá Personalizado' : 'Móvel Personalizado'),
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
      notes: `Desenho importado: ${imageFileName}`,
      customImageUrl: imageUrl,
      customDrawingType: drawingType,
      customTextureFit: drawingType === 'artwork' ? 'front_facade' : 'cover',
    };

    onConfirmPlaceItem(itemToPlace);
    onOpenChange(false);

    toast({
      title: 'Móvel Importado com Sucesso',
      description: 'Clique na planta baixa para posicionar o móvel adequado ao ambiente.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-slate-100 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            Design Personalizado Sob Medida
          </div>
          <DialogTitle className="text-xl font-bold">Importar Desenho / Foto de Móvel</DialogTitle>
          <DialogDescription className="text-xs text-slate-400">
            Traga o desenho de um marceneiro, foto de loja ou esboço e adeque-o com medidas reais em metros para renderizar no ambiente 3D.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* 1. ÁREA DE UPLOAD */}
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {!imageUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-sky-500/70 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-800/40 hover:bg-slate-800/70 group text-center"
              >
                <div className="w-12 h-12 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                  <Upload className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-sm mb-1 text-slate-200">
                  Clique ou arraste o desenho ou foto do móvel
                </h4>
                <p className="text-xs text-slate-400 max-w-sm">
                  Aceita fotos de sofás, croquis de marcenaria, imagens do Pinterest ou desenhos de arquitetura (PNG, JPG, WebP).
                </p>
              </div>
            ) : (
              <div className="p-3 bg-slate-800/70 border border-slate-700 rounded-xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-600 shrink-0 bg-slate-950 flex items-center justify-center">
                    <img src={imageUrl} alt="Desenho" className="object-contain w-full h-full" />
                  </div>
                  <div className="truncate">
                    <span className="text-xs font-semibold text-white block truncate">{imageFileName}</span>
                    <Badge variant="outline" className="text-[10px] border-green-500/40 text-green-400 mt-1">
                      <Check className="h-2.5 w-2.5 mr-1" /> Imagem Carregada
                    </Badge>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                >
                  Trocar Imagem
                </Button>
              </div>
            )}
          </div>

          {/* 2. ESCOLHA DE TIPO DO MÓVEL */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-300">Tipo de Móvel para Modelagem 3D:</Label>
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

          {/* 3. NOME E VALOR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-300">Identificação do Móvel:</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                className="h-9 bg-slate-800 border-slate-700 text-xs text-white"
                placeholder="Ex: Sofá Ilha Orgânico em Linho"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-300">Preço Estimado (R$):</Label>
              <Input
                type="number"
                value={estimatedPrice}
                onChange={e => setEstimatedPrice(Number(e.target.value))}
                className="h-9 bg-slate-800 border-slate-700 text-xs text-white"
                placeholder="R$ 3500"
              />
            </div>
          </div>

          {/* 4. MEDIDAS REAIS PARA ADEQUAÇÃO AO AMBIENTE (METROS) */}
          <div className="p-4 bg-slate-800/50 border border-slate-700/80 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-slate-700/60">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-sky-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Adequação de Medidas no Ambiente</h4>
              </div>
              <span className="text-[10px] text-slate-400">Escala métrica 1:1</span>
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
                  max={2.80}
                  step={0.05}
                  value={[height]}
                  onValueChange={val => setHeight(val[0])}
                />
              </div>
            </div>

            {/* Elevação se for quadro ou prateleira suspensa */}
            {drawingType === 'artwork' && (
              <div className="pt-2 border-t border-slate-700/50 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Altura do Piso (Elevação na Parede):</span>
                  <span className="font-bold font-mono text-amber-400">{elevation.toFixed(2)} m</span>
                </div>
                <Slider
                  min={0.00}
                  max={2.20}
                  step={0.05}
                  value={[elevation]}
                  onValueChange={val => setElevation(val[0])}
                />
              </div>
            )}
          </div>

          {/* 5. AÇÃO FINAL */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-slate-400 hover:text-white"
            >
              Cancelar
            </Button>

            <Button
              onClick={handleConfirm}
              disabled={!imageUrl}
              className="bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-xs px-5 h-9 shadow-lg disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Adequar e Posicionar no Ambiente
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
