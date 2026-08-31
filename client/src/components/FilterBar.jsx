export default function FilterBar({ activeType, activeEffect, onTypeChange, onEffectChange }) {
  const types = [
    { value: 'all', label: 'All' },
    { value: 'Flower', label: 'Flower' },
    { value: 'Edibles', label: 'Edibles' },
    { value: 'Topicals', label: 'Topicals' },
  ];

  const effects = [
    { value: 'all', label: 'All Effects' },
    { value: 'relaxing', label: 'Relaxing' },
    { value: 'energizing', label: 'Energizing' },
    { value: 'sleep aid', label: 'Sleep Aid' },
    { value: 'focus', label: 'Focus' },
    { value: 'creative', label: 'Creative' },
    { value: 'euphoric', label: 'Euphoric' },
    { value: 'pain relief', label: 'Pain Relief' },
  ];

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t.value}
            onClick={() => onTypeChange(t.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeType === t.value
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <select
        value={activeEffect}
        onChange={(e) => onEffectChange(e.target.value)}
        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 focus:border-primary focus:outline-none"
      >
        {effects.map((e) => (
          <option key={e.value} value={e.value}>
            {e.label}
          </option>
        ))}
      </select>
    </div>
  );
}