/** برچسب فارسی در یک خط و دنباله‌ی عددها (چپ‌به‌راست) در خط بعد، هر دو وسط‌چین. */
export default function Seq({ label, values, className = '' }: { label: string; values: string; className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      <p>{label}</p>
      <p dir="ltr" className="font-mono break-words">{values}</p>
    </div>
  );
}
