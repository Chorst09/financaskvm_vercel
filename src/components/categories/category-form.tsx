
"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { CustomCategory } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { ICONS } from '@/components/categories/category-icons';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CategoryFormProps {
  onSubmitSuccess?: () => void;
  initialData?: CustomCategory | null;
  onAddCategory: (name: string, type: 'income' | 'expense', color?: string, icon?: string) => Promise<boolean>;
  onUpdateCategory: (id: string, data: { name?: string; type?: 'income' | 'expense'; color?: string; icon?: string }) => Promise<boolean>;
  existingCategoryNames: string[];
}

export function CategoryForm({
  onSubmitSuccess,
  initialData,
  onAddCategory,
  onUpdateCategory,
  existingCategoryNames
}: CategoryFormProps) {
  const { toast } = useToast();
  
  const categoryFormSchema = z.object({
    name: z.string().min(2, { message: 'Nome da categoria deve ter pelo menos 2 caracteres.' }).max(50)
      .refine(name => {
        const isEditing = !!initialData;
        const originalName = initialData?.name.toLowerCase();
        const currentName = name.toLowerCase();
        // If we are editing and the name hasn't changed, it's valid.
        if (isEditing && originalName === currentName) {
            return true;
        }
        // Otherwise, check if the name is already taken by any other category.
        return !existingCategoryNames.some(existingName => existingName.toLowerCase() === currentName);
      }, {
        message: 'Este nome de categoria já existe.',
      }),
    type: z.enum(['income', 'expense'], { required_error: 'O tipo da categoria é obrigatório.' }),
    color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3b82f6'),
    icon: z.string().min(1, { message: 'Selecione um ícone para a categoria.' }).default('HelpCircle'),
  });


  const form = useForm<z.infer<typeof categoryFormSchema>>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          type: initialData.type,
          color: '#3b82f6', // Default color since we don't have color in CustomCategory type
          icon: initialData.icon || 'HelpCircle',
        }
      : {
          name: '',
          type: 'expense',
          color: '#3b82f6',
          icon: 'HelpCircle',
        },
  });

  const selectedColor = form.watch('color');
  const selectedIcon = form.watch('icon');

  function onSubmit(values: z.infer<typeof categoryFormSchema>) {
    const categoryData = {
      name: values.name,
      type: values.type,
      color: values.color,
      icon: values.icon,
    };

    try {
      if (initialData) {
        onUpdateCategory(initialData.id, categoryData).then((success) => {
          if (success) {
            toast({ title: "Sucesso!", description: "Categoria atualizada." });
            form.reset();
            if (onSubmitSuccess) {
              onSubmitSuccess();
            }
          } else {
            toast({ variant: "destructive", title: "Erro!", description: "Não foi possível atualizar a categoria." });
          }
        }).catch((error) => {
          console.error('Error updating category:', error);
          toast({ variant: "destructive", title: "Erro!", description: "Erro ao atualizar categoria." });
        });
      } else {
        onAddCategory(categoryData.name, categoryData.type, categoryData.color, categoryData.icon).then((success) => {
          if (success) {
            toast({ title: "Sucesso!", description: "Categoria adicionada." });
            form.reset();
            if (onSubmitSuccess) {
              onSubmitSuccess();
            }
          } else {
            toast({ variant: "destructive", title: "Erro!", description: "Não foi possível adicionar a categoria." });
          }
        }).catch((error) => {
          console.error('Error adding category:', error);
          toast({ variant: "destructive", title: "Erro!", description: "Erro ao adicionar categoria." });
        });
      }
    } catch (error) {
      console.error("Failed to save category", error);
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível salvar a categoria." });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome da Categoria</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Assinaturas, Pet" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Tipo</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-row space-x-4"
                  value={field.value}
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl><RadioGroupItem value="expense" /></FormControl>
                    <FormLabel className="font-normal">Despesa</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl><RadioGroupItem value="income" /></FormControl>
                    <FormLabel className="font-normal">Receita</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="icon"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ícone</FormLabel>
              <FormDescription>Selecione um ícone para sua categoria.</FormDescription>
              <FormControl>
                <ScrollArea className="h-48 w-full border rounded-md p-4">
                  <div className="grid grid-cols-8 gap-2">
                    {ICONS.map((iconInfo) => {
                      const IconComponent = iconInfo.icon;
                      const isSelected = selectedIcon === iconInfo.name;
                      return (
                        <button
                          key={iconInfo.name}
                          type="button"
                          className={`p-2 rounded-md border-2 hover:bg-gray-100 transition-colors ${
                            isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                          }`}
                          onClick={() => field.onChange(iconInfo.name)}
                          title={iconInfo.name}
                        >
                          <IconComponent className="h-5 w-5 mx-auto" />
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
                <FormLabel>Cor</FormLabel>
                <FormDescription>Selecione uma cor para sua categoria.</FormDescription>
                <FormControl>
                  <div className="flex flex-wrap gap-2">
                    {[
                      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
                      '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
                      '#f97316', '#6366f1', '#14b8a6', '#eab308'
                    ].map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-full border-2 ${
                          selectedColor === color ? 'border-gray-800' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => field.onChange(color)}
                      />
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
            </FormItem>
          )}
        />


        <Button type="submit" className="w-full">
          {initialData ? 'Atualizar Categoria' : 'Adicionar Categoria'}
        </Button>
      </form>
    </Form>
  );
}

