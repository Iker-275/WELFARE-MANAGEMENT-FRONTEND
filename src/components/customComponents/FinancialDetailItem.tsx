import {
    getDisplayValue,
} from "../../utils/displayValueUtils";

interface FinancialDetailItemProps {
    label: string;
    value?: string | number | null;
    fallback?: string;
    className?: string;
}

const FinancialDetailItem = ({
    label,
    value,
    fallback = "—",
    className = "",
}: FinancialDetailItemProps) => {
    return (
        <div className={className}>
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-gray-800 dark:text-white">
                {getDisplayValue(value, fallback)}
            </p>
        </div>
    );
};

export default FinancialDetailItem;