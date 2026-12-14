const raw = import.meta.env.VITE_MODULES;

export function isModuleEnabled(...moduleNames) {
  if (!raw || raw.trim().toLowerCase() === 'all') return true;
  const enabled = raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return moduleNames.some((name) => enabled.includes(name.toLowerCase()));
}