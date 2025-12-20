export default function Banner() {
  return (
    <div className="bg-[url('/src/assets/banner.jpg')] bg-cover bg-center h-[300px] flex items-center justify-center text-white">
      <div className="bg-black/40 p-6 rounded">
        <h1 className="text-4xl font-bold mb-2">Celebrate Tradition with Style</h1>
        <p className="text-lg">Discover the 2025 Eid Collection</p>
      </div>
    </div>
  );
}
