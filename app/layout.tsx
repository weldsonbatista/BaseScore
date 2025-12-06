import React from 'react';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ToastProvider } from '../contexts/ToastContext';
import { ThemeProvider } from '../contexts/ThemeContext';

// Next.js Metadata
export const metadata = {
  title: 'BaseScore - Football & AI Studio',
  description: 'AI-powered Football Statistics and Management Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script dangerouslySetInnerHTML={{__html: `
          tailwind.config = {
            darkMode: 'class',
            theme: {
              extend: {
                colors: {
                  gray: {
                    850: '#1f2937',
                    950: '#030712',
                  }
                }
              }
            }
          }
        `}} />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{__html: `
            body { font-family: 'Inter', sans-serif; }
            .custom-scrollbar::-webkit-scrollbar { display: none; }
            .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}} />
      </head>
      <body className="bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 transition-colors duration-200">
        <LanguageProvider>
          <ToastProvider>
            <ThemeProvider>
                {children}
            </ThemeProvider>
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
