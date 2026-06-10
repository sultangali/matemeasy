import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, Layers, Lightbulb, Globe, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/Button';
import { Card, CardTitle, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const features = [
    { icon: Layers, title: t('landing.feature1Title'), body: t('landing.feature1Body') },
    { icon: Lightbulb, title: t('landing.feature2Title'), body: t('landing.feature2Body') },
    { icon: Globe, title: t('landing.feature3Title'), body: t('landing.feature3Body') },
  ];

  // Split the hero title so the last word gets the animated gradient treatment.
  const title = t('landing.heroTitle');
  const words = title.split(' ');
  const lead = words.slice(0, -1).join(' ');
  const last = words.at(-1);

  return (
    <div className="min-h-screen">
      <Header />

      <main id="main" className="relative overflow-hidden">
        {/* Atmosphere: warm gradient mesh + dot grid + floating glyphs */}
        <div className="pointer-events-none absolute inset-0 mesh-bg" aria-hidden="true" />
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <FloatingGlyphs />

        {/* Hero */}
        <motion.section
          variants={container}
          initial="hidden"
          animate="show"
          className="relative mx-auto max-w-4xl px-6 pb-20 pt-24 text-center md:pt-32"
        >
          <motion.div variants={item} className="mb-7 flex justify-center">
            <Badge variant="accent" className="px-4 py-1.5 text-sm">
              <Sparkles size={14} />
              {t('common.tagline')}
            </Badge>
          </motion.div>

          <motion.h1
            variants={item}
            className="font-display text-5xl font-semibold leading-[1.05] md:text-6xl"
          >
            {lead} <span className="text-gradient">{last}</span>
          </motion.h1>

          <motion.p variants={item} className="mx-auto mt-7 max-w-2xl text-xl text-text-secondary">
            {t('landing.heroSubtitle')}
          </motion.p>

          <motion.div variants={item} className="mt-11 flex flex-wrap justify-center gap-4">
            <Button size="lg" onClick={() => navigate('/auth/register')}>
              {t('common.getStarted')}
              <ArrowRight size={18} />
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/auth/login')}>
              {t('common.tryDemo')}
            </Button>
          </motion.div>
        </motion.section>

        {/* Features */}
        <motion.section
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="relative mx-auto grid max-w-5xl gap-6 px-6 pb-28 md:grid-cols-3"
        >
          {features.map(({ icon: Icon, title: ft, body }) => (
            <motion.div key={ft} variants={item}>
              <Card interactive className="h-full">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-lg bg-accent-gradient  shadow-accent">
                  <Icon size={26} strokeWidth={1.6} />
                </span>
                <CardTitle className="mt-5 text-2xl">{ft}</CardTitle>
                <CardBody className="text-base">{body}</CardBody>
              </Card>
            </motion.div>
          ))}
        </motion.section>
      </main>
    </div>
  );
}

/** Large math glyphs drifting in the hero background. */
function FloatingGlyphs() {
  const glyphs = [
    { c: '∑', x: '8%', y: '20%', s: '8rem', d: 0 },
    { c: 'π', x: '86%', y: '16%', s: '6rem', d: 1.5 },
    { c: '∫', x: '78%', y: '64%', s: '9rem', d: 0.8 },
    { c: '√', x: '14%', y: '70%', s: '7rem', d: 2.2 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
      {glyphs.map((g) => (
        <motion.span
          key={g.c}
          className="absolute select-none font-display text-accent/[0.07]"
          style={{ left: g.x, top: g.y, fontSize: g.s }}
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: g.d }}
        >
          {g.c}
        </motion.span>
      ))}
    </div>
  );
}
