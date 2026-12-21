import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Radar, HandHelping, BookOpen, BarChart3, Sparkles } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const MODULES = [
  {
    title: 'Problem Radar',
    description: 'Report local issues with photos and location, vote to prioritise them, and track status on an interactive map.',
    to: '/problem-radar',
    icon: Radar,
    tone: 'purple',
    tag: 'Community Priority Engine',
  },
  {
    title: 'Help Exchange',
    description: 'Request or offer assistance across education, tech, food, clothing, transport, and volunteering.',
    to: '/help-exchange',
    icon: HandHelping,
    tone: 'cyan',
    tag: 'Smart Help Matching',
  },
  {
    title: 'Resource Finder',
    description: 'Discover verified educational opportunities, donation centres, and local organisations across Nepal.',
    to: '/resources',
    icon: BookOpen,
    tone: 'green',
    tag: 'Verified Directory',
  },
  {
    title: 'Impact Dashboard',
    description: 'Measure real progress with confirmed help exchanges, resolved problems, and personal contribution history.',
    to: '/impact',
    icon: BarChart3,
    tone: 'amber',
    tag: 'Verified Impact Records',
  },
];

export default function Home() {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <Card className="relative overflow-hidden p-8 sm:p-12">
        <div className="max-w-2xl space-y-5">
          <Badge tone="purple">
            <Sparkles className="h-3.5 w-3.5" />
            Built for Nepal · Community-Powered
          </Badge>

          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Don&apos;t just report problems.{' '}
            <span className="bg-gradient-to-r from-brand-purple to-brand-cyan bg-clip-text text-transparent">
              Help solve them.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl">
            CommonGround connects people who need help with people who can provide it—turning local reports, resource sharing, and small actions into stronger communities.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/problem-radar">
              <Button size="lg">
                Explore Problem Radar
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="secondary" size="lg" onClick={() => setAboutOpen(true)}>
              How it works
            </Button>
          </div>
        </div>
      </Card>

      {/* Core Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Core Modules</h3>
          <Badge tone="cyan">Small actions. Stronger communities.</Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map(({ title, description, to, icon: Icon, tone, tag }) => (
            <Link key={to} to={to} className="group block">
              <Card hover className="h-full space-y-3">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-black/5 dark:bg-white/5 p-2.5 text-brand-purple dark:text-brand-cyan-bright">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge tone={tone}>{tag}</Badge>
                </div>
                <h4 className="text-lg font-semibold group-hover:text-brand-purple dark:group-hover:text-brand-cyan-bright transition">
                  {title}
                </h4>
                <p className="text-sm text-[var(--text-muted)]">{description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Reusable Modal Demo */}
      <Modal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="How CommonGround Works"
      >
        <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--text-muted)]">
          <li>Spot an issue and report it on Problem Radar (duplicate detection keeps reports clean).</li>
          <li>Communities vote and prioritise problems transparently using rule-based scoring.</li>
          <li>Offer or request help in the Help Exchange with smart category &amp; location matching.</li>
          <li>Confirm completed exchanges to log Verified Impact Records.</li>
        </ol>
        <div className="mt-5 flex justify-end">
          <Button size="sm" onClick={() => setAboutOpen(false)}>
            Got it
          </Button>
        </div>
      </Modal>
    </div>
  );
}