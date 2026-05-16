export default function AdminDoctorsLoading() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-4 animate-pulse">
      <div className="h-8 w-52 bg-gray-100 rounded-lg" />
      {[0, 1, 2].map(i => (
        <div key={i} className="h-32 bg-gray-100 rounded-xl" />
      ))}
    </div>
  );
}
