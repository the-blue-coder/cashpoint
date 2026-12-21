"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import moment from "moment";
import type { DateRange } from "react-day-picker";

const useDashboardDateRangePicker = ({ value, onChange }: TUseDashboardDateRangePickerParams) => {
	const t = useTranslations("dashboard.dateRange");
	const [isOpen, setIsOpen] = useState(false);

	const formattedLabel =
		value.from && value.to
			? `${moment(value.from).format("MMM D")} – ${moment(value.to).format("MMM D, YYYY")}`
			: t("placeholder");

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open);
	};

	const handleSelect = (range: DateRange | undefined) => {
		if (range?.from && range?.to) {
			onChange({ from: range.from, to: range.to });
			setIsOpen(false);
		}
	};

	return { formattedLabel, isOpen, handleOpenChange, handleSelect };
};

type TUseDashboardDateRangePickerParams = {
	value: { from: Date; to: Date };
	onChange: (range: { from: Date; to: Date }) => void;
};

export default useDashboardDateRangePicker;
