export default function DashboardLoading() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6 animate-pulse">
      {/* Welcome card skeleton */}
      <div className="h-32 bg-gray-100 rounded-2xl" />
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
      {/* Diet tracker skeleton */}
      <div className="h-48 bg-gray-100 rounded-xl" />
      {/* Appointments skeleton */}
      <div className="h-40 bg-gray-100 rounded-xl" />
    </div>
  );
}
