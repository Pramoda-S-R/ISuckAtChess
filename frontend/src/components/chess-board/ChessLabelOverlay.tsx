import { cn } from "@/lib/utils";

const ChessLabelOverlay = ({
  className,
  isBlack = false,
}: {
  className?: string;
  isBlack: boolean;
}) => {
  function getCoord(row: number, col: number) {
    if (isBlack) return String.fromCharCode(104 - col) + (row + 1).toString();
    return String.fromCharCode(97 + col) + (8 - row).toString();
  }

  return (
    <div className={cn("flex", className)}>
      <div className="grid grid-cols-8 grid-rows-8 w-[min(90vw,90vh)] h-[min(90vw,90vh)]">
        {Array.from({ length: 64 }, (_, index) => {
          const row = Math.floor(index / 8);
          const col = index % 8;
          const isDark = (row + col) % 2 === 0;
          return (
            <div
              key={index}
              className={cn(
                "w-full text-xs p-0.5",
                isDark ? "text-slate-600" : "text-slate-200",
                isBlack ? "" : "text-end self-end"
              )}
            >
              {getCoord(row, col)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChessLabelOverlay;
