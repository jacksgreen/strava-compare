'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect } from 'react';

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-950 text-neutral-50 selection:bg-primary-500/30">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-primary-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-secondary-500/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[url('/hero.png')] bg-cover bg-center opacity-20 mix-blend-overlay" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl text-center"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.8 }}
            className="mb-10 flex justify-center"
          >
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl shadow-2xl shadow-primary-500/20 ring-1 ring-white/10 backdrop-blur-xl">
               <img src="/logo.png" alt="Strava Compare Logo" className="h-full w-full object-cover" />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-6 text-6xl md:text-7xl font-bold leading-tight tracking-tight"
          >
            Elevate Your
            <br />
            <span className="bg-linear-to-r from-primary-400 via-primary-500 to-secondary-400 bg-clip-text text-transparent drop-shadow-lg">
              Fitness Journey
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mx-auto mb-12 max-w-2xl text-lg md:text-xl text-neutral-400 font-light"
          >
            Unlock deep insights from your Strava data. Compare performance, visualize trends, and achieve your peak potential with professional-grade analytics.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-5 justify-center items-center"
          >
            <button
              onClick={() => signIn('strava', { callbackUrl: '/dashboard' })}
              disabled={status === 'loading'}
              className="group relative inline-flex items-center gap-3 bg-primary-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-primary-900/20 hover:bg-primary-500 transition-all hover:shadow-primary-500/20 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7.008 13.828h4.172"/>
              </svg>
              <span>Connect with Strava</span>
            </button>

            <Link
              href="/dashboard?demo=true"
              className="inline-flex items-center gap-2 bg-white/5 text-neutral-200 px-8 py-4 rounded-xl font-semibold text-lg border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all hover:-translate-y-0.5 backdrop-blur-sm"
            >
              <span>View Demo</span>
              <svg className="h-5 w-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-24 grid gap-6 md:grid-cols-3"
          >
            {[
              { icon: "📈", title: "Advanced Analytics", desc: "Deep dive into your performance metrics with interactive, professional-grade charts." },
              { icon: "⚡", title: "Period Comparison", desc: "Compare training blocks, seasons, or years to track your evolution as an athlete." },
              { icon: "🎯", title: "Goal Tracking", desc: "Set targets and monitor your progress with precision and clarity." }
            ].map((feature, i) => (
              <div key={i} className="group relative bg-neutral-900/50 rounded-2xl p-8 border border-white/5 hover:border-primary-500/30 transition-all hover:bg-neutral-900/80 backdrop-blur-sm">
                <div className="absolute inset-0 bg-linear-to-b from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                <div className="relative z-10">
                  <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-neutral-800/50 text-2xl ring-1 ring-white/10 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="mb-3 font-bold text-xl text-neutral-100">{feature.title}</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
