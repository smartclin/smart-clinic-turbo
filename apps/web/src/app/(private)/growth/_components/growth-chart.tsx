'use client';

import { Loader2 } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export interface GrowthDataPoint {
  dateRecorded: Date;
  ageMonths: number;
  heightCm?: number;
  weightKg?: number;
  headCircumferenceCm?: number;
  heightPercentile?: number;
  weightPercentile?: number;
  headCircumferencePercentile?: number;
  bmiPercentile?: number;
}

interface GrowthChartProps {
  data: GrowthDataPoint[];
  type: 'height' | 'weight' | 'headCircumference';
  isLoading: boolean;
}

export function GrowthChart({ data, type, isLoading }: GrowthChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">No growth data available</p>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    ageMonths: item.ageMonths,
    measurement: getMeasurement(item, type),
    percentile: getPercentile(item, type),
    date: new Date(item.dateRecorded).toLocaleDateString(),
  }));

  const config = {
    height: {
      title: 'Height (cm)',
      color: '#3b82f6',
      yAxisLabel: 'Height (cm)',
    },
    weight: {
      title: 'Weight (kg)',
      color: '#10b981',
      yAxisLabel: 'Weight (kg)',
    },
    headCircumference: {
      title: 'Head Circumference (cm)',
      color: '#8b5cf6',
      yAxisLabel: 'Head Circumference (cm)',
    },
  }[type];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{config.title} Growth Chart</CardTitle>
        <CardDescription>Age vs. {config.title} with percentiles</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer
            height="100%"
            width="100%"
          >
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="ageMonths"
                label={{ value: 'Age (months)', position: 'insideBottom', offset: -5 }}
              />
              <YAxis
                label={{ value: config.yAxisLabel, angle: -90, position: 'insideLeft' }}
              />
              <Tooltip
                formatter={(value, name) => {
                  if (name === 'measurement') {
                    return [value, config.title];
                  }
                  if (name === 'percentile') {
                    return [`${value}%`, 'Percentile'];
                  }
                  return [value, name];
                }}
                labelFormatter={(label) => `Age: ${label} months`}
              />
              <Legend />
              <Line
                activeDot={{ r: 6 }}
                dataKey="measurement"
                dot={{ r: 4 }}
                name={config.title}
                stroke={config.color}
                strokeWidth={2}
                type="monotone"
              />
              <Line
                dataKey="percentile"
                name="Percentile"
                stroke="#94a3b8"
                strokeDasharray="5 5"
                strokeWidth={1}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function getMeasurement(item: GrowthDataPoint, type: string): number | undefined {
  switch (type) {
    case 'height':
      return item.heightCm;
    case 'weight':
      return item.weightKg;
    case 'headCircumference':
      return item.headCircumferenceCm;
    case 'bmi':
      if (item.heightCm && item.weightKg) {
        return item.weightKg / (item.heightCm / 100) ** 2;
      }
      return undefined;
    default:
      return undefined;
  }
}

function getPercentile(item: GrowthDataPoint, type: string): number | undefined {
  switch (type) {
    case 'height':
      return item.heightPercentile;
    case 'weight':
      return item.weightPercentile;
    case 'headCircumference':
      return item.headCircumferencePercentile;
    default:
      return undefined;
  }
}
