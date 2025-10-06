'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loan } from '@/lib/definitions';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '../ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';



export function LoansTable({ data }: { data: Loan[] }) {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const handleRowClick = (loanId: string) => {
    router.push(`/loans/${loanId}`);
  };

  const handleDelete = (e: React.MouseEvent, loanId: string) => {
    e.stopPropagation(); // Prevent row click event
    if (!user) return;
    if (confirm('¿Estás seguro de que quieres mover esta venta a la papelera?')) {
        const loanRef = doc(firestore, 'users', user.uid, 'loans', loanId);
        updateDoc(loanRef, { deletedAt: new Date().toISOString() });
        toast({
            title: 'Venta Movida a la Papelera',
            description: `La venta ha sido movida a la papelera.`,
        });
    }
  }

  const getStatusVariant = (status: Loan['status']) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'paid off':
        return 'secondary';
      case 'default':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead>Fecha de Creación</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((loan) => (
              <TableRow key={loan.id} onClick={() => handleRowClick(loan.id)} className="cursor-pointer">
                <TableCell className="font-medium">{loan.borrowerName}</TableCell>
                <TableCell className="capitalize">{loan.productType?.toLowerCase()}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(loan.status)} className="capitalize">{loan.status}</Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(loan.amount)}</TableCell>
                <TableCell>{format(new Date(loan.creationDate), 'PPP')}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => handleDelete(e, loan.id)} className="text-destructive">
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
