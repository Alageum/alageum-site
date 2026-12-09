'use client';

import { createContext, useContext } from 'react';
import { catalogEquipmentGroups } from '@/lib/public/catalog-directions';

const CatalogGroups = createContext(catalogEquipmentGroups);
export const useEditorialCatalogGroups = () => useContext(CatalogGroups);

export default function EditorialCatalogGroups({ groups, children }) {
  return <CatalogGroups.Provider value={groups}>{children}</CatalogGroups.Provider>;
}
