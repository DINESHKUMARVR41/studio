'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  useAuth,
  useUser
} from '@/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Loader2, User as UserIcon } from 'lucide-react';
import CognitoLogo from '@/components/CognitoLogo';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (user && !isUserLoading) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const handleAuthAction = async (action: 'signIn' | 'signUp') => {
    setIsAuthLoading(true);
    setAuthError(null);
    const { email, password } = form.getValues();
    try {
      if (action === 'signIn') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      // Successful login is handled by the useEffect which redirects to '/'
    } catch (error: any) {
      // Map Firebase error codes to user-friendly messages
      let message = 'An unknown error occurred.';
      switch (error.code) {
        case 'auth/invalid-email':
          message = 'Please enter a valid email address.';
          break;
        case 'auth/user-disabled':
          message = 'This user account has been disabled.';
          break;
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          message = 'Invalid email or password.';
          break;
        case 'auth/email-already-in-use':
          message = 'An account with this email already exists.';
          break;
        case 'auth/weak-password':
          message = 'The password is too weak.';
          break;
        default:
          console.error(error);
      }
      setAuthError(message);
      setIsAuthLoading(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
        setAuthError('Anonymous sign-in failed. Please try again.');
        setIsAuthLoading(false);
    }
  }

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-2">
            <CognitoLogo className="w-10 h-10" />
          </div>
          <CardTitle className="text-2xl font-headline">Welcome to Cognito AI</CardTitle>
          <CardDescription>Sign in to access your memories</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
            }}
            className="space-y-4"
          >
            <CardContent>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="name@example.com" {...field} disabled={isAuthLoading} />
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
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} disabled={isAuthLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               {authError && (
                  <p className="text-sm font-medium text-destructive mt-4 text-center">{authError}</p>
                )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <div className="w-full flex gap-2">
                 <Button
                    onClick={() => form.handleSubmit(() => handleAuthAction('signIn'))()}
                    disabled={isAuthLoading}
                    className="flex-1"
                  >
                    {isAuthLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign In
                </Button>
                <Button
                    onClick={() => form.handleSubmit(() => handleAuthAction('signUp'))()}
                    disabled={isAuthLoading}
                    variant="secondary"
                    className="flex-1"
                >
                    Sign Up
                </Button>
              </div>

              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or
                    </span>
                </div>
              </div>
              
              <Button
                variant="outline"
                className="w-full"
                onClick={handleAnonymousSignIn}
                disabled={isAuthLoading}
              >
                {isAuthLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UserIcon className="mr-2 h-4 w-4" />
                )}
                Continue as Guest
              </Button>

            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
