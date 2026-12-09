'use client';

import { createContext, useContext } from 'react';
import { defaultSalesContact } from '@/lib/public/sales-contact';

const SalesContact = createContext(defaultSalesContact);
export const useSalesContact = () => useContext(SalesContact);

export default function EditorialSalesContact({ value, children }) {
  return <SalesContact.Provider value={value}>{children}</SalesContact.Provider>;
}
