'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Building2, Loader2 } from 'lucide-react';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { trpc } from '@/utils/trpc';

const clinicFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'Clinic name is required' })
    .min(3, { message: 'Clinic name must be at least 3 characters' })
    .max(100, { message: 'Clinic name must be less than 100 characters' })
    .regex(/^[a-zA-Z0-9\s\-&.'()]+$/, {
      message:
        'Clinic name can only contain letters, numbers, spaces, and basic punctuation',
    }),
});

type ClinicFormValues = z.infer<typeof clinicFormSchema>;

interface ClinicFormProps {
  onSuccess?: () => void;
}

const ClinicForm = ({ onSuccess }: ClinicFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const form = useForm<ClinicFormValues>({
    resolver: zodResolver(clinicFormSchema),
    defaultValues: {
      name: '',
    },
    mode: 'onChange', // Validate on change for better UX
  });

  // Use tRPC mutation properly
  const createClinicMutation = useMutation(
    trpc.clinic.createClinic.mutationOptions({
      onSuccess: (data) => {
        toast.success('Clinic created successfully! 🎉', {
          description: `"${data.clinic.name}" is now ready to use.`,
        });
        setIsSubmitting(false);
        form.reset();

        // Call onSuccess callback if provided
        onSuccess?.();

        // Optionally redirect or refresh data
        router.refresh();
      },
      onError: (error) => {
        console.error('Clinic creation error:', error);

        if (isRedirectError(error)) {
          return;
        }

        // Handle specific error messages from the server
        const errorMessage =
          error.data?.code === 'CONFLICT'
            ? 'A clinic with this name already exists.'
            : error.message || 'Failed to create clinic. Please try again.';

        toast.error('Error creating clinic', {
          description: errorMessage,
        });
        setIsSubmitting(false);
      },
    }),
  );

  const onSubmit = async (data: ClinicFormValues) => {
    setIsSubmitting(true);

    try {
      await createClinicMutation.mutateAsync({
        name: data.name.trim(),
      });
    } catch (error) {
      // Error is already handled in onError callback
      if (isRedirectError(error)) {
        return;
      }
    }
  };

  // Check if form is valid and not submitting
  const isFormValid = form.formState.isValid && !isSubmitting;

  return (
    <Form {...form}>
      <form
        className="space-y-6"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-medium text-sm">Clinic Name</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Building2 className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      {...field}
                      autoComplete="organization"
                      autoFocus
                      className="py-2.5 pr-4 pl-10"
                      disabled={isSubmitting}
                      placeholder="Enter your clinic name"
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
                {!!field.value &&
                  !form.formState.errors.name &&
                  typeof field.value === 'string' && (
                    <p className="mt-1 text-muted-foreground text-xs">
                      {field.value.length}/100 characters
                    </p>
                  )}
              </FormItem>
            )}
          />
        </div>

        <DialogFooter className="flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:gap-3">
          <Button
            className="w-full sm:w-auto"
            disabled={isSubmitting}
            onClick={() => {
              form.reset();
              onSuccess?.();
            }}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            className="w-full min-w-32 sm:w-auto"
            disabled={!isFormValid || isSubmitting}
            type="submit"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Building2 className="mr-2 h-4 w-4" />
                Create Clinic
              </>
            )}
          </Button>
        </DialogFooter>

        {/* Help text */}
        <div className="border-t pt-2 text-center text-muted-foreground text-xs">
          <p>Your clinic will be ready to accept patients immediately after creation.</p>
        </div>
      </form>
    </Form>
  );
};

export default ClinicForm;
