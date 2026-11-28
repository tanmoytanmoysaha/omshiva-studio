/* Shared Tailwind theme (Play CDN) */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: '#163031',      // page background (deep teal)
        ink2: '#1F3839',     // cards (white 4% over ink)
        line: '#243C3D',     // borders (white 6% over ink)
        lime: '#F0FF6C',     // accent 1
        mint: '#6BFDD9',     // accent 2
        mute: '#A3A3A0',     // body text
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        body: ['Montserrat', 'sans-serif'],
      },
      backgroundImage: {
        accent: 'linear-gradient(90deg,#F0FF6C 0%,#6BFDD9 100%)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shine:   { from: { left: '-75%' }, to: { left: '125%' } },
        spin:    { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        'marquee-slow': 'marquee 45s linear infinite',
        shine: 'shine .9s ease',
        'spin-slow': 'spin 12s linear infinite',
      },
    },
  },
};
