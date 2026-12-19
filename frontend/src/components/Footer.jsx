import { Gift, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#14532D] text-white py-10">
      <div className="max-w-7xl mx-auto px-6 text-center">

        <div className="flex items-center justify-center gap-2 mb-4">
          <Gift size={24} />
          <h2 className="text-xl font-bold">
            Secret Santa, Sorted.
          </h2>
        </div>

        <p className="text-green-100 text-sm">
          Making Christmas gifting simpler, smarter and more magical.
        </p>

        <div className="border-t border-white/20 mt-6 pt-6">

          <p className="flex items-center justify-center gap-2 text-sm">
            Built with
            <Heart size={15} className="text-red-400 fill-red-400" />
            for AWS Winter Hacks 2026
          </p>

          <p className="text-xs text-green-200 mt-3">
            © 2026 Secret Santa, Sorted.
          </p>

        </div>
      </div>
    </footer>
  );
}