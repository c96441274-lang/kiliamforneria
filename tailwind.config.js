/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          terracota: '#B83B24',
          brasa: '#8C2716',
          'terracota-luz': '#D94E34',
          carvao: '#1F1B18',
          oliva: '#4A5D3F',
          creme: '#FAF6F0',
          pergaminho: '#EFE7DA',
          ardosia: '#5C534A',
          borda: '#DED3C3',
          dourado: '#D49A3A',
        },
        semantic: {
          sucesso: '#2F6F4E',
          alerta: '#C97A16',
          erro: '#B42318',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        ui: ['"Plus Jakarta Sans"', '"Segoe UI"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(31, 27, 24, 0.08)',
        elevated: '0 18px 42px -14px rgba(31, 27, 24, 0.16)',
      },
    },
  },
  plugins: [],
};
