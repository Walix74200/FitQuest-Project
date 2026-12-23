import { Dumbbell, Flame, Footprints, Mountain } from 'lucide-react';

const LOOK = {
  'first-workout': [Footprints, '#2563eb', '#1e3a8a'],
  'ten-workouts': [Dumbbell, '#0d9488', '#134e4a'],
  'fifty-workouts': [Mountain, '#7c3aed', '#4c1d95'],
  'week-streak': [Flame, '#ea580c', '#9a3412'],
};

export default function Medal({ id, earned }) {
  const [Icon, color, ribbon] = LOOK[id];
  return (
    <span className={`relative grid h-20 w-16 shrink-0 place-items-start justify-center ${earned ? 'animate-pop' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 64 80" className="absolute inset-0">
        <path d="m18 44-6 34 12-7 8 8V50zM46 44l6 34-12-7-8 8V50z" fill={earned ? ribbon : '#dbe3f3'} />
        <circle cx="32" cy="32" r="30" fill={earned ? color : '#e8edf8'} />
        <circle cx="32" cy="32" r="24.5" fill="none" stroke={earned ? '#ffffff80' : '#fff'} strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
      </svg>
      <Icon className={`relative mt-[18px] size-7 ${earned ? 'text-white' : 'text-[#9aa9cb]'}`} />
    </span>
  );
}
