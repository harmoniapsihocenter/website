// Brandmark (sources/logo/SVG/combined.svg) opening a section, as on the poster
// (sources/design_patterns/background/09.23-HU.jpg): wider than the screen, its top on the section's top edge: the
// section's lime-50 starts at the logo's middle and the logo's fill fades from lime-100 at the top into exactly lime-50 there, so its lower half melts into
// the section. Static and open without JS / with reduced motion; components/motion.tsx raises it out of the section edge on scroll
// via data-bloom (data-bloom-from = "y in viewBox units,scale"; y 125 = half the logo, i.e. fully under the band).
const parts = [
  { d: "M501.47 17.3901C473.01 35.0101 449.29 78.3801 426.92 127.83C420.38 142.37 402.86 161.79 380.84 170.52C365.12 176.78 347.29 181.57 329.96 186.66C288.88 198.65 250.75 212.12 250.75 249.81C250.75 212.12 212.59 198.65 171.51 186.66C154.17 181.57 136.34 176.78 120.63 170.52C98.63 161.79 81.11 142.37 74.54 127.83C52.18 78.3801 28.46 35.0101 0 17.3901C7.74 16.3201 15.14 15.8201 22.2 15.8201C44.91 15.8201 64.09 20.8301 79.65 27.6101C93.36 33.6001 104.26 40.9501 112.31 47.5201C115.73 50.2901 118.63 52.9201 121.02 55.2301C122.74 58.3601 149.2 86.29 150.5 89.5C151.21 91.2 147.29 83.85 148 86C160.84 125.17 173.06 129.59 215 145.5C251.86 159.48 239.85 175.53 240 176L250.75 200L254.5 192C263.44 152.73 266.58 167.5 303.5 153.5C318.06 147.97 329.34 135.07 339.5 123C348.21 112.65 352.58 102.76 359.5 86C361.84 80.32 361.57 85.11 363.5 79.5C366.66 70.31 376.11 63.4401 380.51 55.1901C382.88 52.8901 385.76 50.2801 389.15 47.5201C397.21 40.9501 408.13 33.6001 421.84 27.6101C437.38 20.8301 456.56 15.8201 479.26 15.8201C486.33 15.8201 493.73 16.3201 501.47 17.3901Z", from: "125,0.85" }, // wings
  { d: "M423.52 6.9C423.38 6.98 422.59 7.4 421.31 8.16C421.17 8.24 421.03 8.33 420.87 8.42C419.59 9.19 417.9 10.26 415.91 11.6C415.69 11.74 415.48 11.89 415.26 12.04C414.94 12.27 414.6 12.5 414.25 12.74C400.94 21.87 389.12 33.77 380.37 47.5C370.57 62.86 366.83 80.33 359.96 96.98C354.28 110.75 347.34 124.21 337.7 135.66C328 147.19 315.65 156.05 301.56 161.4C262.25 176.31 250.74 213.58 250.74 213.58C250.74 213.58 239.22 176.31 199.91 161.4C160.6 146.49 145.01 110.57 131.46 69.23C130.78 67.18 130.05 65.16 129.24 63.21C126.8 57.18 123.79 51.63 120.49 46.57C114.86 37.94 108.34 30.69 102.14 24.86C89.3897 12.92 77.9297 6.89 77.9297 6.89C91.0197 5.38 103.18 4.67 114.46 4.67C200.38 4.67 235.19 45.56 246.35 81.65C243.29 68.93 238.73 56.72 232.73 45.5C227.59 35.84 221.29 26.97 214.02 19.31C206.78 11.61 198.52 5.16 189.71 0H201.21C209.63 0 217.73 3.89 222.92 10.88C222.94 10.92 222.97 10.96 223 11C230.05 20.48 235.7 30.92 239.98 41.79C246.19 57.65 249.69 74.33 250.75 91.07V90.95C251.78 74.27 255.28 57.59 261.46 41.79C265.77 30.92 271.42 20.48 278.44 11C278.47 10.96 278.5 10.92 278.53 10.88C283.71 3.89 291.81 0 300.23 0H311.76C302.92 5.16 294.69 11.61 287.42 19.31C280.18 26.97 273.88 35.84 268.71 45.5C262.85 56.49 258.36 68.42 255.31 80.86C260.24 65.42 269.02 51.14 280.63 39.91C280.94 39.61 281.25 39.31 281.57 39.01C299.91 21.82 324.24 12.11 348.75 7.81C361.19 5.63 373.84 4.77 386.47 4.76C392.9 4.75 399.34 4.96 405.76 5.32C408.65 5.48 411.54 5.69 414.43 5.96C416.22 6.13 422.06 7.73 423.52 6.9Z", from: "150,0.75" }, // petals + sprouts
];

// Host section needs `@container relative isolate overflow-hidden` and no background of its own: the band below is
// its background, starting at the logo's middle (half of 150cqw × 250/502 = 37.35cqw).
export function MarkBackdrop() {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 select-none">
        {/* 150% wide: overflows the sides (the section clips it); its top is the section's top edge */}
        <svg data-bloom viewBox="0 0 502 250" className="absolute top-0 left-1/2 block w-[150%] max-w-none -translate-x-1/2">
          <defs>
            <linearGradient id="mb-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="125">
              <stop offset="0" stopColor="var(--color-lime-100)" />
              <stop offset="1" stopColor="var(--color-lime-50)" />
            </linearGradient>
          </defs>
          {parts.map((p) => (
            <path key={p.from} data-bloom-from={p.from} d={p.d} fill="url(#mb-fill)" />
          ))}
        </svg>
      </div>
      {/* section colour from the logo's middle down; painted after the logo, so it hides the logo's lower half */}
      <div aria-hidden className="absolute inset-x-0 top-[37.35cqw] bottom-0 -z-10 bg-lime-50" />
    </>
  );
}
