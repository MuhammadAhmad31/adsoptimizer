import { cn } from '@/lib/utils';
import { DayPicker } from 'react-day-picker';
import * as React from 'react';
import 'react-day-picker/style.css';

type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, ...props }: CalendarProps) {
    return <DayPicker className={cn('p-3', className)} {...props} />;
}

export { Calendar };
