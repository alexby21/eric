'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { addMonths, format, addDays, getDay, nextDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { ProductTypes, InstallmentFrequency } from '@/lib/definitions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';

const FormSchema = z.object({
  borrowerName: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
  borrowerPhone: z.string().min(6, { message: 'El teléfono debe tener al menos 6 caracteres.'}),
  amount: z.coerce.number().positive({ message: 'El monto debe ser positivo.' }),
  installmentsCount: z.coerce.number().int().min(1, { message: 'Debe haber al menos 1 cuota.' }),
  creationDate: z.date({
    required_error: 'Se requiere una fecha de venta.',
  }),
  productType: z.enum(ProductTypes, { required_error: 'Por favor seleccione un tipo de producto.'}),
  installmentFrequency: z.enum(InstallmentFrequency, { required_error: 'Debe seleccionar una frecuencia.'}),
  installmentDayOfWeek: z.string().optional(), // Dia de la semana como string '1' (Lunes) a '0' (Domingo)
});

const weekDays = [
  { value: '1', label: 'Lunes' },
  { value: '2', label: 'Martes' },
  { value: '3', label: 'Miércoles' },
  { value: '4', label: 'Jueves' },
  { value: '5', label: 'Viernes' },
  { value: '6', label: 'Sábado' },
  { value: '0', label: 'Domingo' },
];

export function CreateLoanForm() {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
        borrowerName: '',
        borrowerPhone: '',
        amount: 1000,
        installmentsCount: 12,
        creationDate: new Date(),
        productType: 'ZAPATOS',
        installmentFrequency: 'monthly',
        installmentDayOfWeek: '1',
    }
  });

  const installmentFrequency = form.watch('installmentFrequency');
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const { user } = useUser();
  const firestore = useFirestore();

  const getNextPaymentDate = (startDate: Date, frequency: 'monthly' | 'weekly', dayOfWeek: number | null, index: number): Date => {
    if (frequency === 'monthly') {
      return addMonths(startDate, index);
    } else { // weekly
      let firstPaymentDate = startDate;
      const startDay = getDay(startDate); // 0 = Domingo, 1 = Lunes...
      
      if (dayOfWeek !== null && startDay !== dayOfWeek) {
        firstPaymentDate = nextDay(startDate, dayOfWeek as any);
      }
      
      return addDays(firstPaymentDate, index * 7);
    }
  };


  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Debe iniciar sesión para realizar esta acción.",
        });
        return;
    }
    
    if (data.installmentFrequency === 'weekly' && !data.installmentDayOfWeek) {
        form.setError('installmentDayOfWeek', { message: 'Debe seleccionar un día de la semana.'});
        return;
    }

    startTransition(async () => {
      try {
        const loansCol = collection(firestore, 'users', user.uid, 'loans');
        
        const interestRate = 0;
        const totalWithInterest = data.amount; // Interest is 0
        const installmentAmount = totalWithInterest / data.installmentsCount;
        const creationDate = data.creationDate;

        const installments = Array.from({ length: data.installmentsCount }, (_, i) => {
            const dayOfWeek = data.installmentFrequency === 'weekly' ? parseInt(data.installmentDayOfWeek!, 10) : null;
            const dueDate = getNextPaymentDate(creationDate, data.installmentFrequency, dayOfWeek, data.installmentFrequency === 'monthly' ? i + 1 : i);
            return {
                id: `inst_${Date.now()}_${i}`, // unique id for each installment
                installmentNumber: i + 1,
                dueDate: dueDate.toISOString(),
                amountDue: parseFloat(installmentAmount.toFixed(2)),
                status: 'pending'
            };
        });
        
        const newLoanData = {
            borrowerName: data.borrowerName,
            borrowerPhone: data.borrowerPhone,
            borrowerId: '', // No longer linked to a separate borrower doc
            amount: data.amount,
            interestRate: interestRate,
            status: 'active',
            creationDate: creationDate.toISOString(),
            installments: installments,
            productType: data.productType,
            installmentFrequency: data.installmentFrequency,
            installmentDayOfWeek: data.installmentDayOfWeek || null,
        };

        const docRef = await addDoc(loansCol, newLoanData).catch(error => {
           errorEmitter.emit(
              'permission-error',
              new FirestorePermissionError({
                path: loansCol.path,
                operation: 'create',
                requestResourceData: newLoanData,
              })
            );
            throw error;
        });

        toast({
            title: "Venta Creada",
            description: `Se ha añadido una nueva venta para ${data.borrowerName}.`,
        });
        router.push('/loans');
      } catch (error) {
        if (!(error instanceof FirestorePermissionError)) {
             toast({
                variant: "destructive",
                title: "Error al crear la venta",
                description: "Ocurrió un error al guardar los datos. Revisa los permisos de la base de datos."
            })
        }
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="borrowerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del Cliente</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="borrowerPhone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de Teléfono</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="123-456-7890" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="productType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Producto</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione un tipo de producto" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ProductTypes.map(type => (
                    <SelectItem key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Monto Total de la Venta</FormLabel>
              <FormControl>
                <Input type="number" placeholder="1200" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="installmentFrequency"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Frecuencia de Pago</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="monthly" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Mensual
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="weekly" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Semanal
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {installmentFrequency === 'weekly' && (
            <FormField
            control={form.control}
            name="installmentDayOfWeek"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Día de Pago Semanal</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccione un día" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {weekDays.map(day => (
                        <SelectItem key={day.value} value={day.value}>{day.label}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        )}


        <FormField
          control={form.control}
          name="installmentsCount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de Cuotas</FormLabel>
              <FormControl>
                <Input type="number" placeholder="12" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="creationDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha de Inicio de la Venta</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: es })
                      ) : (
                        <span>Elige una fecha</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
               <FormDescription>
                La primera cuota se calculará a partir de esta fecha.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Crear Venta
        </Button>
      </form>
    </Form>
  );
}
