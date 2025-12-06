"use client";

import dynamic from 'next/dynamic';

// Import the client-side application wrapper dynamically to avoid SSR issues with some libraries if necessary
const App = dynamic(() => import('../App'), { ssr: false });

export default function Home() {
  return <App />;
}
