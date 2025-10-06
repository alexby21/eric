'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Borrower } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import React, { useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { setDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';


const FormSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor ingrese un correo electrónico válido.' }),
  paymentHistory: z.enum(['good', 'average', 'poor'], { required_error: 'Por favor seleccione un historial de pagos.' }),
});

interface BorrowerFormProps {
    borrower: Borrower | null;
    isOpen: boolean;
    onClose: () => void;
}

export function BorrowerForm({ borrower, isOpen, onClose }: BorrowerFormProps) {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  useEffect(() => {
    if (borrower) {
      form.reset(borrower);
    } else {
      form.reset({
        name: '',
        email: '',
        paymentHistory: 'good',
      });
    }
  }, [borrower, form, isOpen]);

  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const { user } = useUser();
  const firestore = useFirestore();

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Debe iniciar sesión para realizar esta acción.",
        });
        return;
    }

    startTransition(async () => {
        try {
            if (borrower) {
                // Update existing borrower
                const borrowerRef = doc(firestore, 'users', user.uid, 'borrowers', borrower.id);
                setDocumentNonBlocking(borrowerRef, data, { merge: true });
                toast({
                    title: "Cliente Actualizado",
                    description: `${data.name} ha sido actualizado.`,
                });
            } else {
                // Create new borrower
                const borrowersCol = collection(firestore, 'users', user.uid, 'borrowers');
                await addDocumentNonBlocking(borrowersCol, data);
                toast({
                    title: "Cliente Creado",
                    description: `Se ha añadido a ${data.name}.`,
                });
            }
            onClose();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error al guardar",
                description: "Ocurrió un error al guardar el cliente."
            })
        }
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle className="font-headline">{borrower ? 'Editar Cliente' : 'Añadir Cliente'}</DialogTitle>
                <DialogDescription>
                    {borrower ? 'Edite los detalles del cliente a continuación.' : 'Rellene los detalles para añadir un nuevo cliente.'}
                </DialogDescription>
            </DialogHeader>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                        <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Correo Electrónico</FormLabel>
                    <FormControl>
                        <Input type="email" placeholder="john.doe@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="paymentHistory"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Historial de Pagos</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccione un historial de pagos" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="good">Bueno</SelectItem>
                            <SelectItem value="average">Promedio</SelectItem>
                            <SelectItem value="poor">Malo</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <DialogFooter className="pt-4">
                    <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                    <Button type="submit" disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {borrower ? 'Guardar Cambios' : 'Crear Cliente'}
                    </Button>
                </DialogFooter>
            </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}
