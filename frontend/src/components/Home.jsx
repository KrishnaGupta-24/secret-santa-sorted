import { Link } from "react-router-dom";
import {
  Gift,
  Users,
  ShieldCheck,
  Shuffle,
  Wallet,
  RefreshCw,
  ArrowRight,
  Snowflake,
  TreePine,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const features = [
  {
    icon: Users,
    title: "Create & Join Events",
    description:
      "Organize a Secret Santa event and invite friends, family or colleagues using a unique invite code.",
  },
  {
    icon: Gift,
    title: "Personal Wishlists",
    description:
      "Share your gift preferences privately and make gifting more meaningful.",
  },
  {
    icon: Shuffle,
    title: "Smart Matching",
    description:
      "Generate randomized assignments while respecting pairing restrictions.",
  },
  {
    icon: ShieldCheck,
    title: "Private Assignments",
    description:
      "Only you can discover your assigned recipient. Keep the surprise alive.",
  },
  {
    icon: Wallet,
    title: "Budget Management",
    description:
      "Set a shared gift budget and exchange date to keep everyone on the same page.",
  },
  {
    icon: RefreshCw,
    title: "Intelligent Dropout Repair",
    description:
      "If someone leaves, repair assignments while minimizing disruption to the remaining participants.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create an event",
    description: "Set your event name, gift budget and exchange date.",
  },
  {
    number: "02",
    title: "Invite your people",
    description: "Share your unique invite code with participants.",
  },
  {
    number: "03",
    title: "Draw Secret Santa",
    description: "Let our matching algorithm assign gift recipients.",
  },
  {
    number: "04",
    title: "Spread the joy",
    description: "Discover your recipient and start gifting!",
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  const actionPath = isAuthenticated
    ? "/dashboard"
    : "/register";

  return (
    <main className="bg-[#FFFBF5]">

      {/* Hero Section */}

      <section className="relative overflow-hidden min-h-[620px] flex items-center">

        <Snowflake
          className="absolute top-12 left-[8%] text-green-900/10"
          size={80}
        />

        <Snowflake
          className="absolute bottom-12 right-[8%] text-red-900/10"
          size={100}
        />

        <Sparkles
          className="absolute top-20 right-[15%] text-yellow-500/30"
          size={50}
        />

        <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center">

          <div>
            <div className="inline-flex items-center gap-2 bg-green-100 text-[#14532D] rounded-full px-4 py-2 text-sm font-semibold mb-6">
              <TreePine size={16} />
              Make Christmas Magical
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight text-[#14532D]">
              Secret Santa,
              <span className="block text-[#991B1B]">
                Sorted.
              </span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed max-w-xl">
              Less planning. More gifting. Organize your Secret Santa
              exchange with smart matching, private wishlists and
              intelligent dropout management.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">

              <Link
                to={actionPath}
                className="inline-flex items-center gap-2 bg-[#991B1B] text-white px-7 py-4 rounded-xl font-semibold hover:bg-red-900 transition shadow-lg"
              >
                {isAuthenticated ? "Open Dashboard" : "Get Started"}
                <ArrowRight size={20} />
              </Link>

              <a
                href="#how-it-works"
                className="border-2 border-[#14532D] text-[#14532D] px-7 py-4 rounded-xl font-semibold hover:bg-green-50 transition"
              >
                How it works
              </a>

            </div>

            <div className="flex flex-wrap gap-5 mt-8 text-sm text-gray-600">
              {["Private", "Smart", "Easy to use"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-700" />
                  {item}
                </span>
              ))}
            </div>

          </div>

          {/* Decorative Gift Card */}

          <div className="relative flex justify-center">

            <div className="absolute inset-0 bg-green-200/30 rounded-full blur-3xl" />

            <div className="relative w-full max-w-md bg-[#14532D] rounded-[40px] p-10 md:p-14 text-center shadow-2xl">

              <div className="flex justify-between text-yellow-300">
                <Sparkles size={30} />
                <Snowflake size={30} />
              </div>

              <div className="bg-white/10 w-44 h-44 mx-auto rounded-full flex items-center justify-center my-8">
                <Gift size={110} strokeWidth={1.3} className="text-yellow-300" />
              </div>

              <h2 className="text-white text-3xl font-bold">
                The joy of giving.
              </h2>

              <p className="text-green-100 mt-3">
                A little mystery. A lot of happiness.
              </p>

              <div className="flex justify-center gap-6 mt-8 text-yellow-300">
                <TreePine size={30} />
                <Gift size={30} />
                <Snowflake size={30} />
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}

      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-14">
            <p className="text-[#991B1B] font-semibold tracking-widest text-sm">
              EVERYTHING YOU NEED
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-[#14532D] mt-3">
              Gifting made smarter
            </h2>

            <p className="text-gray-500 mt-4">
              Everything you need for a stress-free Secret Santa exchange.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="border border-gray-200 rounded-2xl p-7 hover:border-green-700 hover:shadow-lg transition"
                >
                  <div className="w-14 h-14 rounded-xl bg-green-50 text-[#14532D] flex items-center justify-center mb-5">
                    <Icon size={28} />
                  </div>

                  <h3 className="text-xl font-bold text-[#14532D]">
                    {feature.title}
                  </h3>

                  <p className="text-gray-600 mt-3 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* How It Works */}

      <section id="how-it-works" className="py-20 scroll-mt-24">

        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-14">
            <p className="text-[#991B1B] font-semibold tracking-widest text-sm">
              SIMPLE AND FUN
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-[#14532D] mt-3">
              How it works
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {steps.map((step) => (
              <div
                key={step.number}
                className="bg-white rounded-2xl border border-green-900/10 p-7"
              >
                <span className="text-5xl font-extrabold text-[#991B1B]/20">
                  {step.number}
                </span>

                <h3 className="text-xl font-bold text-[#14532D] mt-4">
                  {step.title}
                </h3>

                <p className="text-gray-600 mt-3">
                  {step.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* Call to Action */}

      <section className="px-6 pb-20">

        <div className="max-w-6xl mx-auto bg-[#991B1B] rounded-3xl text-white text-center px-6 py-16">

          <Gift size={48} className="mx-auto mb-6 text-yellow-300" />

          <h2 className="text-3xl md:text-4xl font-bold">
            Ready to spread some Christmas joy?
          </h2>

          <p className="mt-4 text-red-100">
            Bring your favorite people together and let us handle the matching.
          </p>

          <Link
            to={actionPath}
            className="inline-flex items-center gap-2 mt-8 bg-white text-[#991B1B] font-bold px-7 py-4 rounded-xl hover:bg-red-50 transition"
          >
            Get Started
            <ArrowRight size={20} />
          </Link>

        </div>
      </section>

    </main>
  );
}