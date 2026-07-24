import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#1a1a1a',
          color: '#fff',
          border: '1px solid #2a2a2a',
        },
        success: {
          iconTheme: { primary: '#3b82f6', secondary: '#fff' },
        },
      }}
    />
  );
}
