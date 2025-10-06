export type Borrower = {
  id: string;
  name: string;
  email: string;
  paymentHistory: 'good' | 'average' | 'poor';
};

export type Installment = {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string; // ISO string
  amountDue: number;
  status: 'paid' | 'pending' | 'overdue';
};

export const ProductTypes = ["ZAPATOS", "MEDIAS", "VESTIDOS", "PANTALONES", "LICRA", "BOXER", "CAMISAS", "BLUSAS"] as const;

export type ProductType = typeof ProductTypes[number];

export const InstallmentFrequency = ["monthly", "weekly"] as const;

export type Loan = {
  id:string;
  borrowerId: string;
  borrowerName: string; 
  borrowerPhone: string; // Added phone number
  amount: number;
  interestRate: number; // as a percentage, e.g., 5 for 5%
  status: 'active' | 'paid off' | 'default';
  creationDate: string; // ISO string
  installments: Installment[];
  productType: ProductType;
  installmentFrequency: 'monthly' | 'weekly';
  installmentDayOfWeek: string | null; // e.g. '1' for Monday
  deletedAt?: string; // ISO string for soft delete
};
