/** Decorative line-art spray gun with a baby-blue mist arc. */
export function SprayGun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 150" className={className} fill="none" aria-hidden="true">
      <path d="M150 20c34 2 58 26 60 56" stroke="#87d9f6" strokeWidth="9" strokeLinecap="round" />
      <g fill="#5cc6ec">
        {[[30, 40], [22, 52], [36, 56], [16, 66], [28, 68], [40, 72], [20, 80], [34, 84], [26, 94], [12, 52], [8, 72]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2.2} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M56 58h22v18H56z" />
        <path d="M78 52h70a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10h-70z" />
        <path d="M112 80l-6 52h22l14-52" />
        <path d="M128 80c6 10 6 18 0 24" />
        <path d="M150 52V38h22v14" />
      </g>
    </svg>
  );
}
