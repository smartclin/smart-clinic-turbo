/* eslint-disable complexity */
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { PatternFormat } from 'react-number-format';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/utils/trpc';

// --- Text Strings ---
const TEXT = {
  nameRequired: 'Patient name is required.',
  emailInvalid: 'Invalid email address.',
  phoneRequired: 'Phone number is required.',
  genderRequired: 'Gender is required.',
  addPatientTitle: 'Add New Patient',
  editPatientTitle: 'Edit Patient Details',
  addPatientDesc: 'Enter the details for the new patient.',
  editPatientDesc: 'Update the information for this patient.',
  nameLabel: 'Patient Name',
  namePlaceholder: "Enter the patient's full name",
  emailLabel: 'Email',
  emailPlaceholder: 'example@email.com',
  phoneLabel: 'Phone Number',
  genderLabel: 'Gender',
  selectPlaceholder: 'Select gender',
  male: 'Male',
  female: 'Female',
  buttonSave: 'Save Patient',
  buttonSaving: 'Saving...',
  success: 'Patient saved successfully.',
  errorGeneric: 'Failed to save patient. Please try again.',
  errorClinicNotFound: 'You must register a clinic before adding patients.',
};

// --- Validation Schema ---
const formSchema = z.object({
  userId: z.string().optional(),
  firstName: z.string().trim().min(1, { message: TEXT.nameRequired }),
  lastName: z.string().trim().min(1, { message: TEXT.nameRequired }),
  email: z.email({ message: TEXT.emailInvalid }),
  dateOfBirth: z.date().optional(),
  phone: z.string().trim().min(1, { message: TEXT.phoneRequired }),
  gender: z.enum(['male', 'female'], { message: TEXT.genderRequired }),
});

interface UpsertPatientFormProps {
  isOpen: boolean;
  patient?: {
    userId: string | null;
    clinicId: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    dateOfBirth: Date | null;
    image: string | null;
    gender: 'male' | 'female';
    createdAt: Date;
    updatedAt: Date | null;
  };
  onSuccess?: () => void;
}

const UpsertPatientForm = ({ patient, onSuccess, isOpen }: UpsertPatientFormProps) => {
  const router = useRouter();

  const isEditing = !!patient;
  const dialogTitle = isEditing ? TEXT.editPatientTitle : TEXT.addPatientTitle;
  const dialogDesc = isEditing ? TEXT.editPatientDesc : TEXT.addPatientDesc;

  const form = useForm<z.infer<typeof formSchema>>({
    mode: 'onBlur',
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: patient?.userId ?? '',
      firstName: patient?.firstName ?? '',
      lastName: patient?.lastName ?? '',
      email: patient?.email ?? '',
      phone: patient?.phone ? patient.phone.replace(/\D/g, '') : '',
      gender: patient?.gender ?? undefined,
      dateOfBirth: patient?.dateOfBirth ?? undefined,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        userId: patient?.userId ?? '',
        firstName: patient?.firstName ?? '',
        lastName: patient?.lastName ?? '',
        email: patient?.email ?? '',
        dateOfBirth: patient?.dateOfBirth ?? undefined,
        phone: patient?.phone ? patient.phone.replace(/\D/g, '') : '',
        gender: patient?.gender ?? undefined,
      });
    }
  }, [isOpen, form, patient]);
  const queryClient = useQueryClient();

  // ✅ Replace useAction with tRPC mutation
  const upsertPatientMutation = useMutation(
    trpc.patient.upsert.mutationOptions({
      onSuccess: () => {
        toast.success(TEXT.success);
        queryClient.invalidateQueries(trpc.patient.getAll.queryOptions());
        onSuccess?.();
      },
      onError: (error) => {
        if (error.message === 'Clinic not found') {
          toast.error(TEXT.errorClinicNotFound);
          router.push('/clinic-form');
          return;
        }
        toast.error(TEXT.errorGeneric);
      },
    }),
  );

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    upsertPatientMutation.mutate({
      ...values,
      userId: values.userId ?? '',
      dateOfBirth: values.dateOfBirth,
      phone: '',
      clinicId: '',
    });
  };

  const isPending = upsertPatientMutation.isPending;

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogDescription>{dialogDesc}</DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form
          className="space-y-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.nameLabel}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={TEXT.namePlaceholder}
                    {...field}
                  />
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
                <FormLabel>{TEXT.emailLabel}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={TEXT.emailPlaceholder}
                    type="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.phoneLabel}</FormLabel>
                <FormControl>
                  <PatternFormat
                    customInput={Input}
                    format="(##) #####-####"
                    mask="_"
                    onValueChange={(value) => {
                      field.onChange(value.value);
                    }}
                    placeholder="(11) 99999-9999"
                    value={field.value}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.genderLabel}</FormLabel>
                <Select
                  defaultValue={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={TEXT.selectPlaceholder} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">{TEXT.male}</SelectItem>
                    <SelectItem value="female">{TEXT.female}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button
              className="w-full"
              disabled={isPending}
              type="submit"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                TEXT.buttonSave
              )}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default UpsertPatientForm;
