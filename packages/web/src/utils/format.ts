export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
  }).format(amount / 100);
};

export const getTypeLabel = (type: string) => {
  const types: Record<string, string> = {
    cash: 'เงินสด',
    savings: 'บัญชีออมทรัพย์',
    checking: 'ยอดคงเหลือ/กระแสรายวัน',
    credit_card: 'บัตรเครดิต',
  };
  return types[type] || type;
};
