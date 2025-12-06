'use client';

import { formatCurrency } from '@smart-clinic/shared/utils/currency';
import { format, parseISO, subDays } from 'date-fns';
import { DollarSign } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DailyAppointment {
  date: string; // yyyy-MM-dd
  appointments: number;
  revenue: number | null;
}

interface AppointmentsChartProps {
  dailyAppointmentsData: DailyAppointment[];
}

interface ChartDataItem {
  date: string; // dd/MM
  fullDate: string; // yyyy-MM-dd
  appointments: number;
  revenue: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: ChartDataItem; value: number; dataKey: string }[];
  label?: string;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;

    return (
      <div className="rounded-lg border border-border bg-background p-3 shadow-lg">
        <p className="font-semibold text-foreground">
          {format(parseISO(data.fullDate), 'dd/MM/yyyy (EEEE)')}
        </p>

        <div className="mt-2 space-y-1">
          {payload.map((entry) => (
            <div
              className="flex items-center gap-2 text-sm"
              key={entry.dataKey}
            >
              {entry.dataKey === 'revenue' ? (
                <>
                  <div className="h-3 w-3 rounded bg-[#10B981] dark:bg-[#B253FF]" />
                  <span className="text-muted-foreground">Revenue:</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(Number(entry.value))}
                  </span>
                </>
              ) : (
                <>
                  <div className="h-3 w-3 rounded bg-[#0B68F7] dark:bg-[#8B5CF6]" />
                  <span className="text-muted-foreground">Appointments:</span>
                  <span className="font-semibold text-foreground">{entry.value}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const AppointmentsChart = ({ dailyAppointmentsData }: AppointmentsChartProps) => {
  const today = new Date();

  // Generate 21 days: 10 before + today + 10 after
  const chartDays = Array.from({ length: 21 }, (_, i) => {
    const target = subDays(today, 10 - i);
    return format(target, 'yyyy-MM-dd');
  });

  const chartData: ChartDataItem[] = chartDays.map((dateStr) => {
    const dayData = dailyAppointmentsData.find((d) => d.date === dateStr);

    const parsed = parseISO(dateStr);

    return {
      date: format(parsed, 'dd/MM'),
      fullDate: dateStr,
      appointments: dayData?.appointments ?? 0,
      revenue: Number(dayData?.revenue ?? 0),
    };
  });

  const maxAppointments = Math.max(...chartData.map((i) => i.appointments), 1);
  const maxRevenue = Math.max(...chartData.map((i) => i.revenue), 100);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <DollarSign className="h-5 w-5 text-muted-foreground" />
        <CardTitle className="text-lg">Appointments & Revenue</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="min-h-[200px] w-full">
          <AreaChart
            data={chartData}
            height={300}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            width={500}
          >
            <CartesianGrid
              stroke="hsl(var(--border))"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              axisLine={false}
              dataKey="date"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickLine={false}
              tickMargin={10}
            />

            <YAxis
              axisLine={false}
              domain={[0, maxAppointments * 1.1]}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickLine={false}
              tickMargin={8}
              yAxisId="left"
            />

            <YAxis
              axisLine={false}
              domain={[0, maxRevenue * 1.1]}
              orientation="right"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={(v) => formatCurrency(v)}
              tickLine={false}
              tickMargin={8}
              yAxisId="right"
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              dataKey="appointments"
              fill="hsl(var(--primary))"
              fillOpacity={0.2}
              name="Appointments"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              type="monotone"
              yAxisId="left"
            />

            <Area
              dataKey="revenue"
              fill="hsl(var(--chart-1))"
              fillOpacity={0.2}
              name="Revenue"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              type="monotone"
              yAxisId="right"
            />
          </AreaChart>
        </div>

        {/* Legend */}
        <div className="mt-4 flex justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-[#0B68F7] dark:bg-[#8B5CF6]" />
            <span className="text-muted-foreground">Appointments</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-[#10B981] dark:bg-[#B253FF]" />
            <span className="text-muted-foreground">Revenue</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentsChart;
