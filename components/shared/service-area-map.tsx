/** Real map of Simcoe County from OpenStreetMap (no API key, lazy-loaded). Shows region only, no business address. */
export function ServiceAreaMap({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="relative overflow-hidden rounded-[24px] border-[5px] border-white bg-sky-100 shadow-lift">
        <iframe
          title="Map of Simcoe County, Ontario, our service region"
          src="https://www.openstreetmap.org/export/embed.html?bbox=-80.75%2C43.95%2C-79.05%2C45.05&layer=mapnik"
          loading="lazy"
          className="block aspect-[4/3] w-full"
          referrerPolicy="no-referrer"
        />
      </div>
      <p className="mt-2 text-xs text-body">
        Map data &copy; <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors.
      </p>
    </div>
  );
}
