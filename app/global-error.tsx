'use client';

import AppErrorScreen from '@/components/AppErrorScreen';

// Catches errors in the root layout itself, so it must render its own <html> and <body>.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <AppErrorScreen error={error} />
      </body>
    </html>
  );
}
