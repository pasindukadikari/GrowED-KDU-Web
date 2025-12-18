/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      container: { 
        center: true, 
        padding: "1rem" 
      },
      colors: {
        'brand-indigo': '#2b2560',
        'brand-purple': '#5b2b8a',
        'brand-orange': '#ff8a00',
        'kdu-dark': '#0f172a',
        'kdu-slate': '#1e293b',
        'kdu-blue': '#1e40af',
        'kdu-light': '#f1f5f9',
        'kdu-muted': '#94a3b8',
      },
      boxShadow: {
        'kdu-card': '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        'kdu-header': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'kdu-button': '0 10px 30px rgba(43,37,96,0.25)',
        'kdu-button-hover': '0 6px 20px rgba(91,43,138,0.28), 0 0 0 6px rgba(91,43,138,0.08)',
      },
      backgroundImage: {
        'kdu-gradient': 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e40af 100%)',
        'kdu-button-gradient': 'linear-gradient(90deg, var(--brand-indigo) 0%, var(--brand-purple) 70%)',
        'kdu-card-gradient': 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e40af 100%)',
      },
      borderRadius: {
        'kdu-card': '20px',
        'kdu-button': '9999px',
      }
    },
  },
  plugins: [],
}