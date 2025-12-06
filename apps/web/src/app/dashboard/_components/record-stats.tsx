'use client';

import { motion } from 'framer-motion';
import { FileText, Stethoscope, TrendingDown, TrendingUp } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MedicalRecordsStatsProps {
  totalRecords: number;
  recordsThisMonth: number;
  commonDiagnosis: string;
  recordsTrend: number;
}

export default function MedicalRecordsStats({
  totalRecords,
  recordsThisMonth,
  commonDiagnosis,
  recordsTrend,
}: MedicalRecordsStatsProps) {
  const isTrendPositive = recordsTrend > 0;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">Total Records</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{totalRecords.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">All medical records</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{recordsThisMonth}</div>
            <div className="flex items-center text-xs">
              {isTrendPositive ? (
                <TrendingUp className="mr-1 h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="mr-1 h-3 w-3 text-red-600" />
              )}
              <span className={isTrendPositive ? 'text-green-600' : 'text-red-600'}>
                {Math.abs(recordsTrend)}% from last month
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">Common Diagnosis</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="truncate font-bold text-lg">{commonDiagnosis}</div>
            <p className="text-muted-foreground text-xs">Most frequent diagnosis</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">Record Health</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl text-green-600">
              {Math.round((recordsThisMonth / totalRecords) * 100) || 0}%
            </div>
            <p className="text-muted-foreground text-xs">Monthly activity rate</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
