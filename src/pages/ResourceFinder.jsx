import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Clock3,
  HandHeart,
  HeartPulse,
  MapPin,
  Phone,
  Plug,
  RotateCcw,
  Scale,
  Search,
  SearchX,
  Shield,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { RESOURCE_CATEGORIES, RESOURCE_LOCATIONS, resources } from '../data/resources';

const CATEGORY_ICONS = {
  'Emergency & Rescue': Shield,
  'Hospitals & Health': HeartPulse,
  'Municipal & Ward Offices': Building2,
  'Legal & Civic Help': Scale,
  'NGOs & Shelters': HandHeart,
  'Utilities & Water/Power': Plug,
};

const CATEGORY_TONES = {
  'Emergency & Rescue': 'red',
  'Hospitals & Health': 'green',
  'Municipal & Ward Offices': 'purple',
  'Legal & Civic Help': 'amber',
  'NGOs & Shelters': 'cyan',
  'Utilities & Water/Power': 'neutral',
};

export default function ResourceFinder() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeLocation, setActiveLocation] = useState('All locations');

  const filteredResources = useMemo(() => {
    const query = search.trim().toLowerCase();

    return resources.filter((resource) => {
      const matchesCategory = activeCategory === 'All' || resource.category === activeCategory;
      const matchesLocation =
        activeLocation === 'All locations' ||
        resource.location === activeLocation ||
        (activeLocation !== 'Nationwide' && resource.location === 'Nationwide');
      const searchableText = [
        resource.name,
        resource.category,
        resource.location,
        resource.description,
        resource.address,
      ]
        .join(' ')
        .toLowerCase();

      return matchesCategory && matchesLocation && (!query || searchableText.includes(query));
    });
  }, [activeCategory, activeLocation, search]);

  const hasFilters =
    search.trim().length > 0 || activeCategory !== 'All' || activeLocation !== 'All locations';

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('All');
    setActiveLocation('All locations');
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">Resource Finder</h1>
          <Badge tone="amber">
            <AlertTriangle className="h-3.5 w-3.5" />
            Directory details need verification
          </Badge>
        </div>
        <p className="max-w-3xl text-sm text-[var(--text-muted)]">
          Find community services across Nepal by name, category, or location. Verify contact details
          with the organization before visiting or relying on a listing.
        </p>
      </header>

      <Card className="space-y-4">
        <label
          htmlFor="resource-search"
          className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 focus-within:border-brand-purple/60"
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            id="resource-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search resources, services, or areas..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
          />
        </label>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Category
          </p>
          <div className="flex flex-wrap gap-2">
            {['All', ...RESOURCE_CATEGORIES].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  activeCategory === category
                    ? 'border-brand-purple bg-brand-purple/20 text-brand-purple dark:text-brand-cyan-bright'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="grid gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
            District / city
            <select
              value={activeLocation}
              onChange={(event) => setActiveLocation(event.target.value)}
              className="min-w-52 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-normal text-[var(--text-primary)] outline-none focus:border-brand-purple/60"
            >
              <option>All locations</option>
              {RESOURCE_LOCATIONS.map((location) => (
                <option key={location}>{location}</option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <p className="text-sm text-[var(--text-muted)]" aria-live="polite">
              {filteredResources.length} {filteredResources.length === 1 ? 'resource' : 'resources'}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={clearFilters}
              disabled={!hasFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      {filteredResources.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <SearchX className="h-8 w-8 text-[var(--text-muted)]" />
          <div className="space-y-1">
            <h2 className="font-semibold">No resources found</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Try a different search or remove one of your filters.
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={clearFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredResources.map((resource) => {
            const CategoryIcon = CATEGORY_ICONS[resource.category];

            return (
              <Card key={resource.id} hover className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-brand-purple/10 p-2.5 text-brand-purple dark:text-brand-cyan-bright">
                    <CategoryIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={CATEGORY_TONES[resource.category]}>{resource.category}</Badge>
                      <Badge tone="neutral">
                        <MapPin className="h-3 w-3" />
                        {resource.location}
                      </Badge>
                    </div>
                    <h2 className="font-semibold leading-snug">{resource.name}</h2>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {resource.description}
                </p>

                <div className="mt-auto space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{resource.address}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{resource.phone}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{resource.hours}</span>
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
