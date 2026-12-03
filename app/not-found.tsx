import Link from "next/link";

// 404
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="mt-4 text-xl font-bold">找不到這一頁</h1>
      <p className="mt-2 text-sm text-gray-500">
        這顆豆子可能已經下架或連結有誤。
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-accent px-5 py-2.5 font-bold text-white hover:opacity-90"
      >
        回首頁
      </Link>
    </div>
  );
}
