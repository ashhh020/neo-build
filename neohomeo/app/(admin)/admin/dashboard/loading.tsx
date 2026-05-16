export default function AdminDashboardLoading() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6 animate-pulse">
      <div className="h-10 w-48 bg-gray-100 rounded-lg" />
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
      {[0, 1, 2].map(i => (
        <div key={i} className="h-24 bg-gray-100 rounded-xl" />
      ))}
    </div>
  );
}
