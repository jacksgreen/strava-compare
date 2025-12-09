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
    <main className="relative min-h-screen overflow-hidden bg-linear-to-br from-neutral-50 via-primary-50/20 to-secondary-50/20">
      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl text-center"
        >
          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-8 flex justify-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-primary-500 to-primary-600 shadow-lg">
              <span className="text-4xl">📊</span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-6 text-5xl md:text-6xl font-bold leading-tight tracking-tight text-neutral-900"
          >
            Track Your
            <br />
            <span className="bg-linear-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
              Fitness Progress
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mx-auto mb-12 max-w-2xl text-lg md:text-xl text-neutral-600"
          >
            Connect your Strava account and visualize your progress over time.
            See how much fitter you're getting with detailed metrics and comparisons.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button
              onClick={() => signIn('strava', { callbackUrl: '/dashboard' })}
              disabled={status === 'loading'}
              className="inline-flex items-center gap-3 bg-primary-500 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg hover:bg-primary-600 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7.008 13.828h4.172"/>
              </svg>
              <span>Connect with Strava</span>
            </button>

            <Link
              href="/dashboard?demo=true"
              className="inline-flex items-center gap-2 bg-white text-neutral-700 px-8 py-4 rounded-lg font-semibold text-lg border-2 border-neutral-300 hover:bg-neutral-50 transition-all"
            >
              <span>Try Demo</span>
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-20 grid gap-6 md:grid-cols-3"
          >
            <div className="bg-white rounded-xl p-6 shadow-md border border-neutral-200">
              <div className="mb-4 text-4xl">📈</div>
              <h3 className="mb-2 font-semibold text-lg text-neutral-900">Track Progress</h3>
              <p className="text-neutral-600 text-sm">
                Visualize your fitness trends with interactive charts and graphs
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-neutral-200">
              <div className="mb-4 text-4xl">⚡</div>
              <h3 className="mb-2 font-semibold text-lg text-neutral-900">Compare Performance</h3>
              <p className="text-neutral-600 text-sm">
                Compare time periods to see your improvement and identify patterns
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-neutral-200">
              <div className="mb-4 text-4xl">🎯</div>
              <h3 className="mb-2 font-semibold text-lg text-neutral-900">Detailed Analytics</h3>
              <p className="text-neutral-600 text-sm">
                Get insights into pace, distance, elevation, and heart rate trends
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
