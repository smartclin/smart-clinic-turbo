import { formatCurrency } from '@smart-clinic/shared/utils/currency';
import { CalendarIcon, DollarSignIcon, UserIcon, UsersIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StatsCardsProps {
  totalRevenue: number;
  totalAppointments: number;
  totalPatients: number;
  totalDoctors: number;
}

const StatsCards = ({
  totalRevenue,
  totalAppointments,
  totalPatients,
  totalDoctors,
}: StatsCardsProps) => {
  const stats = [
    {
      title: 'Revenue',
      value: formatCurrency(totalRevenue),
      icon: DollarSignIcon,
    },
    {
      title: 'Appointments',
      value: totalAppointments.toString(),
      icon: CalendarIcon,
    },
    { title: 'Patients', value: totalPatients.toString(), icon: UserIcon },
    { title: 'Doctors', value: totalDoctors.toString(), icon: UsersIcon },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ title, value, icon: Icon }) => (
        <Card
          className="gap-2"
          key={title}
        >
          <CardHeader className="flex items-center gap-2 pb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="font-medium text-muted-foreground text-sm">
              {title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;
