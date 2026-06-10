import { motion } from 'motion/react';
import { GeometricArt } from '@/components/GeometricArt';
import { Header } from '@/components/Header';

/** Split-screen auth shell: form on the left, animated geometry on the right. */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col">
        <Header />
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full max-w-sm"
          >
            <h1 className="font-display text-3xl font-semibold">{title}</h1>
            {subtitle && <p className="mt-2 text-text-secondary">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>
      <div className="hidden lg:block">
        <GeometricArt />
      </div>
    </div>
  );
}
