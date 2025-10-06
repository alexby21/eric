'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loan } from '@/lib/definitions';
import { formatCurrency } from '@/lib/utils';

export function RecentLoans({ loans }: { loans: Loan[]}) {
  
  return (
    <div className="space-y-6">
      {loans.map((loan) => (
        <div key={loan.id} className="flex items-center p-2">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={`https://picsum.photos/seed/${loan.id}/100/100`}
              alt="Avatar"
              data-ai-hint="person face"
            />
            <AvatarFallback>{loan.borrowerName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">
              {loan.borrowerName}
            </p>
            <p className="text-sm text-muted-foreground">{/* No email available anymore */}</p>
          </div>
          <div className="ml-auto font-medium">
            {formatCurrency(loan.amount)}
          </div>
        </div>
      ))}
    </div>
  );
}
