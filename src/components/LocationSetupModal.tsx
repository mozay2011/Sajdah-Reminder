import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Navigation,
  Search,
  X,
  Check,
  Loader2,
  Globe,
  Compass,
  Sliders,
  Sparkles,
  ChevronRight,
  Info,
} from 'lucide-react';
import { LocationData, CalculationMethodKey } from '../types';
import {
  PRESET_INDIAN_CITIES,
  PRESET_GLOBAL_CITIES,
  INDIAN_STATES,
  COUNTRY_RECOMMENDATIONS,
} from '../data/cities';

interface LocationSetupModalProps {
  currentLocation: LocationData;
  onSelectLocation: (loc: LocationData, recommendedMethod?: CalculationMethodKey) => void;
  onClose: () => void;
}

type TabType = 'india' | 'global' | 'search' | 'coords';

export const LocationSetupModal: React.FC<LocationSetupModalProps> = ({
  currentLocation,
  onSelectLocation,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('india');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('All India');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineResults, setOnlineResults] = useState<LocationData[]>([]);

  // Manual Coordinates State
  const [customLat, setCustomLat] = useState(currentLocation.latitude.toString());
  const [customLng, setCustomLng] = useState(currentLocation.longitude.toString());
  const [customCity, setCustomCity] = useState(currentLocation.city || 'Custom Location');
  const [customCountry, setCustomCountry] = useState(currentLocation.country || 'Custom');

  // Filtered Indian Cities
  const filteredIndianCities = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PRESET_INDIAN_CITIES.filter((item) => {
      const matchState = selectedState === 'All India' || item.state === selectedState;
      const matchQuery =
        !q ||
        item.city.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q);
      return matchState && matchQuery;
    });
  }, [searchQuery, selectedState]);

  // Filtered Global Cities
  const filteredGlobalCities = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PRESET_GLOBAL_CITIES.filter((item) => {
      return (
        !q ||
        item.city.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  // Auto-Detect GPS Location with reverse geocoding
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let city = 'My Current Location';
        let country = 'GPS';

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
          );
          if (res.ok) {
            const data = await res.json();
            city =
              data.address?.city ||
              data.address?.town ||
              data.address?.village ||
              data.address?.county ||
              'My Location';
            country = data.address?.country || 'Detected Country';
          }
        } catch {
          // Fallback to coordinates
        }

        const isIndia = country.toLowerCase().includes('india');
        const recommendedMethod: CalculationMethodKey | undefined = isIndia
          ? 'Karachi'
          : undefined;

        const newLoc: LocationData = {
          latitude,
          longitude,
          city,
          country,
          source: 'gps',
        };

        setIsDetectingGps(false);
        onSelectLocation(newLoc, recommendedMethod);
        onClose();
      },
      (err) => {
        setIsDetectingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('Location permission denied. Please choose your city below.');
        } else {
          setGpsError('Unable to retrieve GPS coordinates. Please select your city from the list.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Perform online geocode search via OpenStreetMap Nominatim
  const handleOnlineSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearchingOnline(true);
    setActiveTab('search');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&limit=10`
      );
      if (res.ok) {
        const data = await res.json();
        const formatted: LocationData[] = data.map((item: any) => {
          const parts = (item.display_name || '').split(',');
          const city = parts[0] ? parts[0].trim() : item.name;
          const country = parts[parts.length - 1] ? parts[parts.length - 1].trim() : '';
          const state = parts.length > 2 ? parts[parts.length - 2].trim() : undefined;
          return {
            city,
            country,
            state,
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
            source: 'search',
          };
        });
        setOnlineResults(formatted);
      }
    } catch {
      // Ignore network errors
    } finally {
      setIsSearchingOnline(false);
    }
  };

  const handleApplyCustomCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      alert('Please enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }

    onSelectLocation({
      latitude: lat,
      longitude: lng,
      city: customCity.trim() || 'Custom Coordinates',
      country: customCountry.trim() || 'Manual',
      source: 'search',
    });
    onClose();
  };

  const handleCityPick = (loc: LocationData) => {
    const isIndia = loc.country.toLowerCase().includes('india');
    const recommended = isIndia ? 'Karachi' : undefined;
    onSelectLocation(loc, recommended);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#041e19]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div
        id="location-setup-modal"
        className="relative w-full max-w-2xl bg-[#062a22] border border-[#d4af37]/30 rounded-[2rem] p-5 sm:p-7 shadow-2xl space-y-4 max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Decorative gold aura */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#d4af37]/10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.25em]">
                City & Country Selector
              </p>
              <h3 className="text-xl font-serif font-light italic text-[#e5e7eb]">
                Adjust Salah Times For Any Location
              </h3>
            </div>
          </div>
          <button
            id="close-location-modal-btn"
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Action Bar: GPS + Quick Search */}
        <div className="flex flex-col sm:flex-row gap-2">
          {/* GPS Auto-Detect */}
          <button
            id="auto-detect-gps-btn"
            onClick={handleDetectGPS}
            disabled={isDetectingGps}
            className="py-3 px-4 rounded-xl bg-[#d4af37] hover:bg-[#b8860b] text-[#041e19] font-bold text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shrink-0"
          >
            {isDetectingGps ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Locating GPS...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4" />
                <span>Auto-Detect GPS</span>
              </>
            )}
          </button>

          {/* Search Form */}
          <form onSubmit={handleOnlineSearch} className="relative flex-1">
            <input
              id="city-search-input"
              type="text"
              placeholder="Search Chennai, Mumbai, Delhi, London, Dubai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-24 py-3 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb] placeholder-emerald-400/40 text-xs focus:outline-none focus:border-[#d4af37]/60 transition-colors"
            />
            <Search className="w-4 h-4 text-emerald-400/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              disabled={isSearchingOnline || !searchQuery.trim()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#d4af37] text-white hover:text-[#041e19] text-[10px] uppercase tracking-wider font-bold transition-all disabled:opacity-30 cursor-pointer"
            >
              {isSearchingOnline ? 'Finding...' : 'Search'}
            </button>
          </form>
        </div>

        {gpsError && (
          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/40 text-xs text-rose-300 flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('india')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'india'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'bg-white/5 text-emerald-100/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>🇮🇳 India ({PRESET_INDIAN_CITIES.length}+ Cities)</span>
          </button>

          <button
            onClick={() => setActiveTab('global')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'global'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'bg-white/5 text-emerald-100/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>🌍 International Countries</span>
          </button>

          {onlineResults.length > 0 && (
            <button
              onClick={() => setActiveTab('search')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'search'
                  ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                  : 'bg-white/5 text-emerald-100/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>🔍 Results ({onlineResults.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('coords')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'coords'
                ? 'bg-[#d4af37] text-[#041e19] shadow-sm'
                : 'bg-white/5 text-emerald-100/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>📐 Coordinates</span>
          </button>
        </div>

        {/* TAB 1: INDIA CITIES & STATE FILTERS */}
        {activeTab === 'india' && (
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            {/* State Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              {INDIAN_STATES.map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedState(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedState === st
                      ? 'bg-[#d4af37]/20 border border-[#d4af37] text-[#d4af37]'
                      : 'bg-white/5 border border-transparent text-emerald-200/60 hover:text-emerald-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Indian Cities Grid */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px]">
              {filteredIndianCities.length === 0 ? (
                <div className="text-center py-8 text-emerald-400/50 text-xs">
                  No cities found matching &quot;{searchQuery}&quot; in {selectedState}. Try searching online above.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredIndianCities.map((loc) => {
                    const isSelected =
                      Math.abs(loc.latitude - currentLocation.latitude) < 0.01 &&
                      Math.abs(loc.longitude - currentLocation.longitude) < 0.01;

                    return (
                      <button
                        key={`${loc.city}-${loc.state}`}
                        onClick={() => handleCityPick(loc)}
                        className={`text-left p-3 rounded-2xl transition-all flex items-center justify-between border cursor-pointer group ${
                          isSelected
                            ? 'bg-[#d4af37]/15 border-[#d4af37]/60 text-[#d4af37]'
                            : 'bg-white/5 hover:bg-white/10 border-white/5 text-[#e5e7eb]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-[#d4af37]' : 'text-emerald-400/40 group-hover:text-[#d4af37]'
                            }`}
                          />
                          <div className="truncate">
                            <div className="text-xs font-semibold truncate text-[#e5e7eb]">
                              {loc.city}
                            </div>
                            <div className="text-[10px] text-emerald-400/60 flex items-center gap-1.5">
                              <span>{loc.state}</span>
                              <span>•</span>
                              <span className="font-mono">{loc.latitude.toFixed(2)}°N</span>
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="px-2 py-0.5 rounded-md bg-[#d4af37] text-[#041e19] text-[9px] font-bold uppercase tracking-wider shrink-0">
                            Active
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/60 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GLOBAL COUNTRIES */}
        {activeTab === 'global' && (
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            {/* Country Recommendation Banner */}
            <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-500/20 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#d4af37]" />
                <span className="text-emerald-100">
                  Global astronomical calculation methods adjust automatically per country.
                </span>
              </div>
            </div>

            {/* Global Cities Grid */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredGlobalCities.map((loc) => {
                  const isSelected =
                    Math.abs(loc.latitude - currentLocation.latitude) < 0.01 &&
                    Math.abs(loc.longitude - currentLocation.longitude) < 0.01;

                  return (
                    <button
                      key={`${loc.city}-${loc.country}`}
                      onClick={() => handleCityPick(loc)}
                      className={`text-left p-3 rounded-2xl transition-all flex items-center justify-between border cursor-pointer group ${
                        isSelected
                          ? 'bg-[#d4af37]/15 border-[#d4af37]/60 text-[#d4af37]'
                          : 'bg-white/5 hover:bg-white/10 border-white/5 text-[#e5e7eb]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#d4af37]' : 'text-emerald-400/40 group-hover:text-[#d4af37]'
                          }`}
                        />
                        <div className="truncate">
                          <div className="text-xs font-semibold truncate text-[#e5e7eb]">
                            {loc.city}
                          </div>
                          <div className="text-[10px] text-emerald-400/60">
                            {loc.country}
                          </div>
                        </div>
                      </div>

                      {isSelected ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#d4af37] text-[#041e19] text-[9px] font-bold uppercase tracking-wider shrink-0">
                          Active
                        </span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/60 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ONLINE SEARCH RESULTS */}
        {activeTab === 'search' && (
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px]">
            <div className="text-[10px] uppercase font-bold text-[#d4af37] tracking-wider mb-2">
              Online Search Results ({onlineResults.length})
            </div>
            {onlineResults.map((loc, idx) => (
              <button
                key={`online-result-${idx}`}
                onClick={() => handleCityPick(loc)}
                className="w-full text-left p-3 rounded-2xl bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#d4af37]" />
                  <div>
                    <div className="text-xs font-semibold text-[#e5e7eb]">{loc.city}</div>
                    <div className="text-[10px] text-emerald-400/60">
                      {loc.state ? `${loc.state}, ` : ''}{loc.country}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#d4af37]">
                  {loc.latitude.toFixed(3)}°, {loc.longitude.toFixed(3)}°
                </span>
              </button>
            ))}
          </div>
        )}

        {/* TAB 4: MANUAL COORDINATES */}
        {activeTab === 'coords' && (
          <form onSubmit={handleApplyCustomCoords} className="space-y-3 text-xs pt-1">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-emerald-200/70 text-xs">
              Enter custom latitude and longitude coordinates for any isolated location, vessel, or unlisted town.
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-emerald-400/60 block mb-1 uppercase tracking-wider text-[10px]">
                  Latitude (-90 to +90)
                </label>
                <input
                  type="number"
                  step="any"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb] focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="text-emerald-400/60 block mb-1 uppercase tracking-wider text-[10px]">
                  Longitude (-180 to +180)
                </label>
                <input
                  type="number"
                  step="any"
                  value={customLng}
                  onChange={(e) => setCustomLng(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb] focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-emerald-400/60 block mb-1 uppercase tracking-wider text-[10px]">
                  City Label
                </label>
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb]"
                />
              </div>
              <div>
                <label className="text-emerald-400/60 block mb-1 uppercase tracking-wider text-[10px]">
                  Country Label
                </label>
                <input
                  type="text"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[#e5e7eb]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#d4af37] text-[#041e19] font-bold uppercase tracking-wider text-xs hover:bg-[#b8860b] transition-colors cursor-pointer"
            >
              Save & Calculate Prayer Times
            </button>
          </form>
        )}

        {/* Current Active Location Info Footer */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-emerald-400/60">
          <div className="flex items-center gap-1.5">
            <span className="text-[#d4af37] font-semibold">Active:</span>
            <span className="text-[#e5e7eb] font-medium">
              {currentLocation.city}, {currentLocation.country}
            </span>
          </div>
          <span className="font-mono text-[11px]">
            {currentLocation.latitude.toFixed(2)}°N, {currentLocation.longitude.toFixed(2)}°E
          </span>
        </div>
      </div>
    </div>
  );
};
