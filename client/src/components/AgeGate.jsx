import { useState } from 'react';

export default function AgeGate() {
  const [visible, setVisible] = useState(() => {
    return sessionStorage.getItem('ageVerified') === 'true';
  });

  if (visible) return null;

  const handleYes = () => {
    sessionStorage.setItem('ageVerified', 'true');
    setVisible(true);
  };

  const handleNo = () => {
    window.location.href = 'https://www.google.com';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10">
      <div className="mx-4 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl text-center">
        <div className="mb-6">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <span className="text-3xl">🌿</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">W-Shop</h1>
          <p className="mt-1 text-sm text-gray-600">Premium Cannabis Dispensary</p>
        </div>

        <div className="mb-8 rounded-lg bg-bg p-4">
          <p className="text-lg font-semibold text-gray-800">
            Are you 21 or older to enter this site?
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Age verification required by law
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleNo}
            className="flex-1 rounded-lg border-2 border-gray-300 bg-white px-4 py-3 font-semibold text-gray-600 transition hover:border-gray-400 hover:bg-gray-50"
          >
            No, I'm Under 21
          </button>
          <button
            onClick={handleYes}
            className="flex-1 rounded-lg border-2 border-primary bg-primary px-4 py-3 font-semibold text-white transition hover:bg-primary-dark"
          >
            Yes, I'm 21+
          </button>
        </div>

        <p className="mt-6 text-xs text-gray-600">
          By entering this site, you agree to our Terms of Service and Privacy Policy.
          This is a school project — no real products are sold.
        </p>
      </div>
    </div>
  );
}