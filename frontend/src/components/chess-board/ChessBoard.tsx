// import React from "react";

import { cn } from "@/lib/utils";

const ChessBoard = ({ className }: { className?: string }) => {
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
              className={`${isDark ? "bg-slate-200" : "bg-slate-600"}`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ChessBoard;
