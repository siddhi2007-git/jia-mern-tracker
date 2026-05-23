export default function Avatar({ user, size = 'md' }) {
  const sizes = { sm: 'h-6 w-6 text-xs', md: 'h-8 w-8 text-sm', lg: 'h-10 w-10' };
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '?';

  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-jia-600 font-medium text-white`}
      title={user?.name || user?.email}
    >
      {initials}
    </div>
  );
}
