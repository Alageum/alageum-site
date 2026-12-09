export const defaultSalesContact = { phone: '+7 771 005 22 22', tel: '+77710052222', email: 'sales@alageum.com' };

export function editorialSalesContact(records) {
  const sales = records?.find(record => record.category === 'Единый отдел продаж');
  if (!sales) return defaultSalesContact;
  return {
    phone: sales.phone || defaultSalesContact.phone,
    tel: sales.phone?.replace(/[^+\d]/g, '') || defaultSalesContact.tel,
    email: sales.email || defaultSalesContact.email,
  };
}
