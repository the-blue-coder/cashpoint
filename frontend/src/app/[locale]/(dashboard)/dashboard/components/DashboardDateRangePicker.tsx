"use client";

import useDashboardDateRangePicker from "./hooks/useDashboardDateRangePicker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const DashboardDateRangePicker: React.FC<TDashboardDateRangePickerProps> = ({ value, onChange }) => {
	const { formattedLabel, isOpen, handleOpenChange, handleSelect } = useDashboardDateRangePicker({ value, onChange });

	return (
		<Popover open={isOpen} onOpenChange={handleOpenChange}>
			<PopoverTrigger asChild>
				<Button variant="outline" className="cursor-pointer text-sm font-normal">
					{formattedLabel}
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				<Calendar
					mode="range"
					selected={{ from: value.from, to: value.to }}
					onSelect={handleSelect}
					numberOfMonths={2}
					disabled={{ after: new Date() }}
				/>
			</PopoverContent>
		</Popover>
	);
};

type TDashboardDateRangePickerProps = {
	value: { from: Date; to: Date };
	onChange: (range: { from: Date; to: Date }) => void;
};

export default DashboardDateRangePicker;
