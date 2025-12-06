'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { trpc } from '@/utils/trpc';

interface GrowthTableProps {
  patientId: string;
}

export function GrowthTable({ patientId }: GrowthTableProps) {
  const queryClient = useQueryClient();

  const { data: records, isLoading } = useQuery(
    trpc.growth.getByPatientId.queryOptions({ patientId }),
  );

  const deleteMutation = useMutation(
    trpc.growth.delete.mutationOptions({
      onSuccess: () => {
        toast.success('Record deleted successfully');

        queryClient.invalidateQueries({
          queryKey: trpc.growth.getByPatientId.queryKey({ patientId }),
        });
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to delete record');
      },
    }),
  );

  const handleDelete = (id: string) => {
    toast.warning('Are you sure?', {
      description: 'This growth record will be permanently removed.',
      action: {
        label: 'Delete',
        onClick: () => deleteMutation.mutate({ id }),
      },
    });
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!records || records.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">No growth records found</div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Age (months)</TableHead>
            <TableHead>Height (cm)</TableHead>
            <TableHead>Weight (kg)</TableHead>
            <TableHead>Head Circumference (cm)</TableHead>
            <TableHead>Height %ile</TableHead>
            <TableHead>Weight %ile</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell>
                {format(new Date(record.dateRecorded), 'MMM dd, yyyy')}
              </TableCell>
              <TableCell>{record.patientAgeMonths?.toFixed(1)}</TableCell>
              <TableCell>{record.heightCm?.toFixed(1)}</TableCell>
              <TableCell>{record.weightKg?.toFixed(2)}</TableCell>
              <TableCell>{record.headCircumferenceCm?.toFixed(1)}</TableCell>
              <TableCell>
                {record.heightPercentile ? `${record.heightPercentile.toFixed(1)}%` : '-'}
              </TableCell>
              <TableCell>
                {record.weightPercentile ? `${record.weightPercentile.toFixed(1)}%` : '-'}
              </TableCell>

              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => handleDelete(record.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
