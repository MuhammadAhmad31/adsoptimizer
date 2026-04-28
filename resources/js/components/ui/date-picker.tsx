import { cn } from '@/lib/utils';
import { format, isValid, parse } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type DatePickerProps = {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    className?: string;
};

function parseDate(value: string): Date | undefined {
    if (!value) {
        return undefined;
    }

    const parsed = parse(value, 'yyyy-MM-dd', new Date());
    return isValid(parsed) ? parsed : undefined;
}

export function DatePicker({ id, value, onChange, placeholder, className }: DatePickerProps) {
    const selectedDate = parseDate(value);

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button id={id} variant="outline" className={cn('w-full justify-start text-left font-normal', !selectedDate && 'text-muted-foreground', className)}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'PPP') : placeholder}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => onChange(date ? format(date, 'yyyy-MM-dd') : '')}
                    initialFocus
                />
            </PopoverContent>
        </Popover>
    );
}
