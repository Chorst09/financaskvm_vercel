
"use client";

import { useMemo, useCallback } from 'react';
import { useCategories } from './useCategories';
import { TRANSACTION_CATEGORIES as predefinedCategories, CategoryConfig } from '@/components/transactions/categories';
import { getIconComponent } from '@/components/categories/category-icons';
import { HelpCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type CombinedCategory = CategoryConfig & { isCustom?: boolean, id?: string };

export function useAllCategories(customCategories?: any[]) {
    const { categories: hookCategories = [] } = useCategories() || {};
    const categoriesToUse = customCategories || hookCategories;

    const allCategories: CombinedCategory[] = useMemo(() => {
        const customCategoryConfigs: CombinedCategory[] = (categoriesToUse || []).map(c => ({
            id: c.id,
            name: c.name,
            type: c.type,
            icon: getIconComponent(c.icon || 'HelpCircle'), // Use o ícone da categoria customizada
            isCustom: true
        }));
        
        const predefined = predefinedCategories.map(c => ({...c, isCustom: false}));
        
        // Filter out predefined categories that have the same name as a custom one.
        const filteredPredefined = predefined.filter(p => 
            !customCategoryConfigs.some(c => 
                c.name && 
                p.name && 
                typeof c.name === 'string' && 
                typeof p.name === 'string' && 
                c.name.toLowerCase() === p.name.toLowerCase()
            )
        );
        
        return [...filteredPredefined, ...customCategoryConfigs].sort((a,b) => a.name.localeCompare(b.name));
    }, [categoriesToUse]);

    const getCategoriesByType = useCallback((type: 'income' | 'expense') => {
        return allCategories.filter(c => c.type === type || c.type === 'general');
    }, [allCategories]);
    
    const getCategoryByName = useCallback((name?: string): CombinedCategory | undefined => {
        if (!name || typeof name !== 'string') return undefined;
        const found = allCategories.find(c => c.name && typeof c.name === 'string' && c.name.toLowerCase() === name.toLowerCase());
        console.log('🔍 [useAllCategories] getCategoryByName:', name, '→', found);
        return found;
    }, [allCategories]);

    const getCategoryIcon = useCallback((name?: string): LucideIcon => {
        if (!name || typeof name !== 'string') return HelpCircle;
        return getCategoryByName(name)?.icon || HelpCircle;
    }, [getCategoryByName]);

    return { allCategories, getCategoriesByType, getCategoryByName, getCategoryIcon };
}
