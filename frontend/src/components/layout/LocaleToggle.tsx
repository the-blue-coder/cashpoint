"use client";

import { Globe } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useLocaleToggle from "@/components/layout/hooks/useLocaleToggle";

const LocaleToggle: React.FC = () => {
    const { currentLocale, isPending, localeOptions, handleChange } = useLocaleToggle();

    return (
        <Select value={currentLocale} onValueChange={handleChange} disabled={isPending}>
            <SelectTrigger size="sm" className="w-auto cursor-pointer gap-2">
                <Globe className="size-4" />
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
                {localeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                        {opt.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};

export default LocaleToggle;
