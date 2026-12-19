import { Gift, Snowflake, TreePine, Sparkles } from "lucide-react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="min-h-[80vh] bg-[#FFFBF5] flex items-center justify-center px-4 py-12">

      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-xl border border-green-900/10">

        {/* Decorative Panel */}

        <div className="hidden md:flex relative overflow-hidden bg-[#14532D] text-white p-12 flex-col justify-center items-center text-center">

          <Snowflake
            size={90}
            className="absolute top-8 left-8 text-white/10"
          />

          <Sparkles
            size={60}
            className="absolute bottom-10 right-8 text-yellow-300/30"
          />

          <div className="bg-white/10 rounded-full p-10 mb-8">
            <Gift size={100} strokeWidth={1.3} className="text-yellow-300" />
          </div>

          <h2 className="text-4xl font-bold">
            Secret Santa,
            <span className="block text-yellow-300">Sorted.</span>
          </h2>

          <p className="mt-5 text-green-100 leading-relaxed">
            A little mystery, a lot of happiness.
            Make this Christmas unforgettable.
          </p>

          <div className="flex gap-6 mt-8 text-yellow-300">
            <TreePine size={28} />
            <Gift size={28} />
            <Snowflake size={28} />
          </div>

        </div>

        {/* Authentication Form */}

        <div className="p-7 sm:p-12">

          <div className="bg-red-50 text-[#991B1B] w-14 h-14 rounded-xl flex items-center justify-center mb-6">
            <Gift size={28} />
          </div>

          <h1 className="text-3xl font-bold text-[#14532D]">
            {title}
          </h1>

          <p className="text-gray-500 mt-2 mb-8">
            {subtitle}
          </p>

          {children}

        </div>
      </div>
    </main>
  );
}