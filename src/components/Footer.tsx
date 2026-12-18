import { useApp } from '../context/AppContext';

export function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="bg-[#0B1F3A]/92 backdrop-blur-2xl border-t border-white/15 text-[#E2E8F0] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-flex items-center gap-2.5 text-white"
            >
              <span className="font-display text-2xl font-semibold tracking-tight">
                WAYORA
              </span>
            </a>
            <p className="text-sm text-[#CBD5E1] max-w-sm leading-relaxed">
              The world, one journey away. Quietly crafted trip planning across India and
              international destinations without hidden fees or clutter.
            </p>
            <p className="text-xs text-[#94A3B8] max-w-md leading-relaxed">
              Planning notice: Fares, room rates, and schedules displayed on WAYORA are
              realistic sample itineraries for demonstration and do not represent live
              airline, hotel, or rail inventory.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#94A3B8]">
              Book Travel
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Flights', path: '/flights' },
                { label: 'Hotels', path: '/hotels' },
                { label: 'Holiday Packages', path: '/holidays' },
                { label: 'Trains', path: '/trains' },
                { label: 'Intercity Buses', path: '/buses' },
              ].map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className="text-[#CBD5E1] hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#94A3B8]">
              Popular Routes
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/flights')}
                  className="hover:text-white transition-colors text-left"
                >
                  Delhi to Mumbai
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/hotels')}
                  className="hover:text-white transition-colors text-left"
                >
                  Goa Boutique Stays
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/holidays')}
                  className="hover:text-white transition-colors text-left"
                >
                  Kerala Backwaters
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/holidays')}
                  className="hover:text-white transition-colors text-left"
                >
                  Santorini Escapes
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#94A3B8]">
              Traveller Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="hover:text-white transition-colors text-left"
                >
                  Manage My Trips
                </button>
              </li>
              <li>24/7 Concierge · +91 22 4890 1120</li>
              <li>support@wayora.travel</li>
              <li>Mumbai · Bengaluru · New Delhi</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} WAYORA Travel Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>All fares shown in INR (₹)</span>
            <span>·</span>
            <span>Transparent sample pricing</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
