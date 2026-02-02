/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Poppins', 'sans-serif'],
            },
            colors: {
                primary: '#4F46E5', // Indigo 600
                secondary: '#EC4899', // Pink 500
                accent: '#10B981', // Emerald 500
                purple: '#8B5CF6', // Purple 500
                background: '#F3F4F6', // Gray 100
                card: '#FFFFFF',
            }
        },
    },
    plugins: [],
}
