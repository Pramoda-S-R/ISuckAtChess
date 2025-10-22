interface ChessEvalProps {
  score: number;
  mate_in: number | null;
}

const ChessEval = ({ score = 0, mate_in = null }: ChessEvalProps) => {
  const maxScore = 15;

  // Clamp score
  let normalizedScore = Math.max(Math.min(score, maxScore), -maxScore);

  // Convert score to percentage for bar fill
  const barPercent = ((normalizedScore + maxScore) / (2 * maxScore)) * 100;

  // Display text
  const displayText = mate_in
    ? mate_in > 0
      ? `M${mate_in}`
      : `M${-mate_in}`
    : normalizedScore.toFixed(2);

  // Determine bar color
  const barColor = "bg-slate-50";

  // Text color for readability
  const textColor =
    "text-slate-200 text-shadow-[0_0_3px_black,0_0_3px_black,0_0_3px_black,0_0_3px_black]";

  return (
    <div className="w-10 h-[90vh] relative bg-slate-800 overflow-hidden">
      <div
        className={`${barColor} absolute bottom-0 w-full transition-all duration-300`}
        style={{ height: `${barPercent}%` }}
      ></div>
      <div
        className={`absolute inset-0 flex items-center justify-center font-bold text-xs ${textColor} text-center`}
      >
        {displayText}
      </div>
    </div>
  );
};

export default ChessEval;
