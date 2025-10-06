import { Borrower, Loan, Installment } from './definitions';
import { add, formatISO } from 'date-fns';

const borrowers: Borrower[] = [
  { id: 'bor-1', name: 'John Doe', email: 'john.doe@example.com', paymentHistory: 'good' },
  { id: 'bor-2', name: 'Jane Smith', email: 'jane.smith@example.com', paymentHistory: 'average' },
  { id: 'bor-3', name: 'Peter Jones', email: 'peter.jones@example.com', paymentHistory: 'poor' },
  { id: 'bor-4', name: 'Mary Williams', email: 'mary.williams@example.com', paymentHistory: 'good' },
];

function generateInstallments(loanId: string, totalAmount: number, numInstallments: number, startDate: Date): Installment[] {
  const installmentAmount = totalAmount / numInstallments;
  const installments: Installment[] = [];
  const now = new Date();

  for (let i = 1; i <= numInstallments; i++) {
    const dueDate = add(startDate, { months: i });
    let status: 'paid' | 'pending' | 'overdue' = 'pending';
    
    if (i < 3 && loanId === 'loan-1') {
      status = 'paid';
    } else if (i < 2 && loanId === 'loan-2') {
      status = 'paid';
    }

    if (dueDate < now && status === 'pending') {
      status = 'overdue';
    }

    installments.push({
      id: `inst-${loanId}-${i}`,
      loanId,
      installmentNumber: i,
      dueDate: formatISO(dueDate),
      amountDue: parseFloat(installmentAmount.toFixed(2)),
      status,
    });
  }
  return installments;
}

const loans: Loan[] = [
  {
    id: 'loan-1',
    borrowerId: 'bor-1',
    borrowerName: 'John Doe',
    amount: 5000,
    interestRate: 5,
    status: 'active',
    creationDate: formatISO(add(new Date(), { months: -4 })),
    installments: [],
  },
  {
    id: 'loan-2',
    borrowerId: 'bor-2',
    borrowerName: 'Jane Smith',
    amount: 10000,
    interestRate: 7.5,
    status: 'active',
    creationDate: formatISO(add(new Date(), { months: -3 })),
    installments: [],
  },
  {
    id: 'loan-3',
    borrowerId: 'bor-3',
    borrowerName: 'Peter Jones',
    amount: 2500,
    interestRate: 10,
    status: 'active',
    creationDate: formatISO(add(new Date(), { months: -2 })),
    installments: [],
  },
    {
    id: 'loan-4',
    borrowerId: 'bor-4',
    borrowerName: 'Mary Williams',
    amount: 15000,
    interestRate: 4.5,
    status: 'paid off',
    creationDate: formatISO(add(new Date(), { months: -14 })),
    installments: [],
  },
];

// Populate installments
loans.forEach(loan => {
    const totalWithInterest = loan.amount * (1 + loan.interestRate / 100);
    const numberOfInstallments = 12; // Assume 12 installments for all
    loan.installments = generateInstallments(loan.id, totalWithInterest, numberOfInstallments, new Date(loan.creationDate));
    if(loan.status === 'paid off') {
        loan.installments.forEach(i => i.status = 'paid');
    }
});


// Data fetching functions
export async function getLoans(): Promise<Loan[]> {
  // In a real app, this would be a database call.
  // We add a short delay to simulate network latency.
  await new Promise(resolve => setTimeout(resolve, 500));
  return JSON.parse(JSON.stringify(loans));
}

export async function getLoanById(id: string): Promise<Loan | undefined> {
  await new Promise(resolve => setTimeout(resolve, 200));
  const loan = loans.find(loan => loan.id === id);
  return loan ? JSON.parse(JSON.stringify(loan)) : undefined;
}

export async function getBorrowers(): Promise<Borrower[]> {
  await new Promise(resolve => setTimeout(resolve, 100));
  return JSON.parse(JSON.stringify(borrowers));
}

export async function getBorrowerById(id: string): Promise<Borrower | undefined> {
  await new Promise(resolve => setTimeout(resolve, 50));
  const borrower = borrowers.find(b => b.id === id);
  return borrower ? JSON.parse(JSON.stringify(borrower)) : undefined;
}