'use client';

import { useQuery } from '@tanstack/react-query';
import {
  GrowthChart,
  type GrowthDataPoint,
} from '@/app/(private)/growth/_components/growth-chart';
import { GrowthForm } from '@/app/(private)/growth/_components/growth-form';
import {
  GrowthSummary,
  type GrowthSummaryType,
} from '@/app/(private)/growth/_components/growth-summary';
import { GrowthTable } from '@/app/(private)/growth/_components/growth-table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trpc } from '@/utils/trpc';

export function PatientGrowthSection({ patientId }: { patientId: string }) {
  // Fetch raw chart data (dates are strings)
  const rawGrowthQuery = useQuery({
    ...trpc.growth.getChartData.queryOptions({ patientId }),
    enabled: !!patientId,
  });

  // Fetch raw summary data (dates are strings)
  const rawSummaryQuery = useQuery({
    ...trpc.growth.getSummary.queryOptions({ patientId }),
    enabled: !!patientId,
  });

  // Transform chart data to correct types
  const chartData: GrowthDataPoint[] =
    rawGrowthQuery.data?.map((d) => ({
      dateRecorded: new Date(d.dateRecorded),
      heightCm: d.heightCm ?? 0,
      weightKg: d.weightKg ?? 0,
      headCircumferenceCm: d.headCircumferenceCm ?? 0,
      heightPercentile: d.heightPercentile ?? 0,
      weightPercentile: d.weightPercentile ?? 0,
      bmiPercentile: d.bmiPercentile ?? 0,
      ageMonths: d.ageMonths ?? 0,
    })) ?? [];

  // Transform summary data to correct types
  const summaryData: GrowthSummaryType | null = rawSummaryQuery.data
    ? {
        totalRecords: rawSummaryQuery.data.totalRecords,
        latestMeasurement: rawSummaryQuery.data.latestMeasurement
          ? {
              date: rawSummaryQuery.data.latestMeasurement.date
                ? new Date(rawSummaryQuery.data.latestMeasurement.date)
                : new Date(),
              height: rawSummaryQuery.data.latestMeasurement.height ?? 0,
              weight: rawSummaryQuery.data.latestMeasurement.weight ?? 0,
              headCircumference:
                rawSummaryQuery.data.latestMeasurement.headCircumference ?? 0,
              ageMonths: rawSummaryQuery.data.latestMeasurement.ageMonths ?? 0,
            }
          : {
              date: new Date(),
              height: 0,
              weight: 0,
              headCircumference: 0,
              ageMonths: 0,
            },
        growthVelocity: {
          height: rawSummaryQuery.data.growthVelocity.height ?? 0,
          weight: rawSummaryQuery.data.growthVelocity.weight ?? 0,
        },
        percentiles: {
          height: rawSummaryQuery.data.percentiles.height ?? 0,
          weight: rawSummaryQuery.data.percentiles.weight ?? 0,
          headCircumference: rawSummaryQuery.data.percentiles.headCircumference ?? 0,
        },
      }
    : null;

  return (
    <>
      {/* Growth Summary + Add New Record */}
      <div className="grid gap-6 md:grid-cols-2">
        <GrowthSummary
          isLoading={rawSummaryQuery.isLoading}
          summary={summaryData}
        />
        <Card>
          <CardHeader>
            <CardTitle>Add New Record</CardTitle>
            <CardDescription>Record new growth measurements</CardDescription>
          </CardHeader>
          <CardContent>
            <GrowthForm
              onSuccessAction={() => {
                rawGrowthQuery.refetch();
                rawSummaryQuery.refetch();
              }}
              patientId={patientId}
            />
          </CardContent>
        </Card>
      </div>

      {/* Growth Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Growth Charts</CardTitle>
          <CardDescription>Visualize growth patterns and percentiles</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            className="space-y-4"
            defaultValue="height"
          >
            <TabsList>
              <TabsTrigger value="height">Height-for-Age</TabsTrigger>
              <TabsTrigger value="weight">Weight-for-Age</TabsTrigger>
              <TabsTrigger value="headCircumference">Head Circumference</TabsTrigger>
            </TabsList>
            {['height', 'weight', 'headCircumference'].map((type) => (
              <TabsContent
                key={type}
                value={type}
              >
                <GrowthChart
                  data={chartData}
                  isLoading={rawGrowthQuery.isLoading}
                  type={type as 'height' | 'weight' | 'headCircumference'}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Growth History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Growth History</CardTitle>
          <CardDescription>View all growth records in table format</CardDescription>
        </CardHeader>
        <CardContent>
          <GrowthTable patientId={patientId} />
        </CardContent>
      </Card>
    </>
  );
}
