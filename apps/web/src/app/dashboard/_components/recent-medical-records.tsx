'use client';

import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { FileText, Stethoscope, User } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MedicalRecord {
  id: string;
  diagnosis: string;
  createdAt: Date;
  patient?: {
    firstName: string;
    lastName: string;
  } | null;
  doctor?: {
    name: string;
  } | null;
}

interface RecentMedicalRecordsProps {
  records: MedicalRecord[];
}

export default function RecentMedicalRecords({ records }: RecentMedicalRecordsProps) {
  if (records.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">Recent Medical Records</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center text-muted-foreground">
            <FileText className="mx-auto mb-3 h-12 w-12 opacity-50" />
            <p className="text-sm">No medical records found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">Recent Medical Records</CardTitle>
          </div>
          <Link
            className="font-medium text-blue-600 text-sm hover:text-blue-700"
            href="/record/medical-records"
          >
            View All
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {records.map((record, index) => (
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:border-blue-200 hover:bg-blue-50"
            initial={{ opacity: 0, x: -20 }}
            key={record.id}
            transition={{ delay: index * 0.1 }}
          >
            <div className="shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-start justify-between">
                <h4 className="truncate font-medium text-gray-900 text-sm">
                  {record.diagnosis || 'No diagnosis'}
                </h4>
                <Badge
                  className="ml-2 shrink-0 text-xs"
                  variant="outline"
                >
                  {format(new Date(record.createdAt), 'MMM dd')}
                </Badge>
              </div>

              <div className="space-y-1 text-gray-600 text-xs">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span className="truncate">
                    {record.patient?.firstName}{' '}
                    {record.patient?.lastName ?? 'Unknown Patient'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Stethoscope className="h-3 w-3" />
                  <span className="truncate">
                    Dr. {record.doctor?.name ?? 'Unknown Doctor'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
