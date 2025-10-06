'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/firebase';
import { initiateEmailSignIn, initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { DollarSign, Loader2 } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { FirebaseError } from 'firebase/app';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor ingrese un correo válido.' }),
  password: z.string().min(8, { message: 'La contraseña debe tener al menos 8 caracteres.' }),
});

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
        // We will try to sign in first
        await initiateEmailSignIn(auth, values.email, values.password);
        // The onAuthStateChanged listener in the provider will handle the redirect on success
    } catch (error) {
        if (error instanceof FirebaseError) {
            // If the user is not found, we create a new user with the provided credentials
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                try {
                    await initiateEmailSignUp(auth, values.email, values.password);
                    toast({
                        title: "¡Cuenta Creada!",
                        description: "Creando tu cuenta y redirigiendo...",
                    });
                    // onAuthStateChanged will handle the redirect
                } catch (signUpError) {
                     toast({
                        variant: 'destructive',
                        title: 'Error de Registro',
                        description: 'No se pudo crear la cuenta.',
                    });
                    setIsLoading(false);
                }
                return; 
            } else if (error.code === 'auth/wrong-password') {
                 toast({
                    variant: 'destructive',
                    title: 'Error de Inicio de Sesión',
                    description: 'La contraseña es incorrecta.',
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Error de Inicio de Sesión',
                    description: 'Ocurrió un error inesperado.',
                });
            }
        } else {
             toast({
                variant: 'destructive',
                title: 'Error de Inicio de Sesión',
                description: 'Ocurrió un error inesperado.',
            });
        }
        setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center mb-4">
                <DollarSign className="w-12 h-12 text-primary" />
            </div>
          <CardTitle className="text-2xl font-headline">Iniciar Sesión en ERIC.corp</CardTitle>
          <CardDescription>Ingrese sus credenciales para acceder al panel.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo Electrónico</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="tu@correo.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="********" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Iniciar Sesión
              </Button>
            </form>
          </Form>
           <div className="mt-4 text-center text-sm">
                ¿No tienes una cuenta?{' '}
                <Link href="/signup" className="underline">
                    Regístrate
                </Link>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
