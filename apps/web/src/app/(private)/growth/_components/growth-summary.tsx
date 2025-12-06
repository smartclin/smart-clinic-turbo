'use client';

import { Loader2, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface GrowthSummaryType {
  totalRecords: number;
  latestMeasurement: {
    date: Date;
    height: number;
    weight: number;
    headCircumference?: number;
    ageMonths?: number;
  };
  growthVelocity: {
    height: number;
    weight: number;
  };
  percentiles: {
    height: number;
    weight: number;
    headCircumference: number;
  };
}

export interface GrowthSummaryProps {
  summary: {
    totalRecords: number;
    latestMeasurement: {
      date: Date;
      height?: number;
      weight?: number;
      headCircumference?: number;
      ageMonths?: number;
    };
    growthVelocity: {
      height?: number;
      weight?: number;
    };
    percentiles: {
      height?: number;
      weight?: number;
      headCircumference?: number;
    };
  } | null;
  isLoading: boolean;
}

export function GrowthSummary({ summary, isLoading }: GrowthSummaryProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (!summary) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Growth Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No growth data available</p>
        </CardContent>
      </Card>
    );
  }

  const getPercentileStatus = (percentile?: number) => {
    if (!percentile) {
      return 'unknown';
    }
    if (percentile < 5) {
      return 'low';
    }
    if (percentile > 95) {
      return 'high';
    }
    return 'normal';
  };

  const getVelocityStatus = (velocity?: number) => {
    if (!velocity) {
      return 'stable';
    }
    if (velocity > 0) {
      return 'increasing';
    }
    return 'decreasing';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Growth Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Total Records</p>
            <p className="font-bold text-2xl">{summary.totalRecords}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Latest Age</p>
            <p className="font-bold text-2xl">
              {summary.latestMeasurement.ageMonths?.toFixed(1)} months
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Height Percentile</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {summary.percentiles.height?.toFixed(1) || '-'}%
              </span>
              {getPercentileIcon(getPercentileStatus(summary.percentiles.height))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Weight Percentile</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {summary.percentiles.weight?.toFixed(1) || '-'}%
              </span>
              {getPercentileIcon(getPercentileStatus(summary.percentiles.weight))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Height Velocity</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {summary.growthVelocity.height?.toFixed(1) || '-'} cm/yr
              </span>
              {getVelocityIcon(getVelocityStatus(summary.growthVelocity.height))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getPercentileIcon(status: string) {
  switch (status) {
    case 'low':
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    case 'high':
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    default:
      return <Minus className="h-4 w-4 text-gray-500" />;
  }
}

function getVelocityIcon(status: string) {
  switch (status) {
    case 'increasing':
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    case 'decreasing':
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    default:
      return <Minus className="h-4 w-4 text-gray-500" />;
  }
}
