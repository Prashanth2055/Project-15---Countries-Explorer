
import { useState, useEffect } from "react";

interface Country {
  names: {
    common: string;
    official: string;
  };
  region: string;
  population: number;
  capitals: {
    name: string;
  }[]
  | null;
  flag: {
    emoji: string;
  };
  codes: {
    alpha_3: string
  };

  borders: string[];

  subregion: string;

  area: {
    kilometers: number
  }

  timezones: string[]
}

function App() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState<string>("")
  const [region, setRegion] = useState<string>("All")
  const [sortBy, setSortBy] = useState<string>("")

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null)

  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("darkMode") === "true")

  const getCountries = async () => {
    try {
      setLoading(true);
      setError(null);

      const allCountries: Country[] = [];
      let offset = 0;

      while (true) {
        const response = await fetch(
          `https://api.restcountries.com/countries/v5?limit=100&offset=${offset}`,
          {
            headers: {
              Authorization: `Bearer ${import.meta.env.VITE_COUNTRIES_API_KEY}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch countries");
        }

        const data = await response.json();

        allCountries.push(...data.data.objects);

        if (!data.data.meta.more) break;

        offset += 100;
      }

      setCountries(allCountries);

    } catch {
      setError("Failed to fetch countries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCountries();
  }, []);

  useEffect(() => {
  localStorage.setItem("darkMode", String(darkMode));

  document.documentElement.classList.toggle("dark", darkMode);
}, [darkMode]);

  const filteredCountries = countries.filter((country) =>
    country.names.common.toLowerCase().includes(search.toLowerCase()) &&
    (region === "All" || country.region === region)
  )

  const sortedCountries = [...filteredCountries].sort((a, b) => {
    if (sortBy === "name-asc")
      return a.names.common.localeCompare(b.names.common);

    if (sortBy === "name-desc")
      return b.names.common.localeCompare(a.names.common);

    if (sortBy === "population-asc")
      return a.population - b.population;

    if (sortBy === "population-desc")
      return b.population - a.population;

    return 0;
  });

  const clearFilters = () => {
    setSearch("")
    setRegion("All")
    setSortBy("")
  }

  const getBorderCountry = (code: string) => {
    const country = countries.find((c) => c.codes.alpha_3 === code)

    if (country) {
      setSelectedCountry(country)
    }
  }

  return (
    <div className="p-3 sm:p-6 lg:p-8 min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 select-none">
        Where in the world?
      </h1>

      <button
    onClick={() => setDarkMode(!darkMode)}
    className="border rounded-lg px-4 py-2 cursor-pointer
    bg-white dark:bg-black
    text-black dark:text-white
    border-black dark:border-white"
  >
    {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
  </button>

  </div>

      {loading && <p>Loading countries...</p>}

      {error && <p className="text-black dark:text-white">{error}</p>}

      <p>Total Countries: {countries.length}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mt-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for a country"
          className="w-full min-w-0 border rounded-lg p-2 sm:p-3 text-sm sm:text-base bg-white dark:bg-black text-black dark:text-white border-black dark:border-white placeholder:text-black/60 dark:placeholder:text-white/60"
        />

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full min-w-0 border rounded-lg p-2 sm:p-3 text-sm sm:text-base bg-white dark:bg-black text-black dark:text-white border-black dark:border-white"
        >
          <option value="All">All Regions</option>
          <option value="Africa">Africa</option>
          <option value="Americas">Americas</option>
          <option value="Asia">Asia</option>
          <option value="Europe">Europe</option>
          <option value="Oceania">Oceania</option>
          <option value="Antarctic">Antarctic</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full min-w-0 border rounded-lg p-2 sm:p-3 text-sm sm:text-base bg-white dark:bg-black text-black dark:text-white border-black dark:border-white"
        >
          <option value="">Sort By</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="population-asc">Population (Low to High)</option>
          <option value="population-desc">Population (High to Low)</option>
        </select>

        <button
          onClick={() => clearFilters()}
          className="w-full rounded-lg border p-2 sm:p-3 bg-black dark:bg-white text-white dark:text-black border-black dark:border-white text-sm sm:text-base cursor-pointer"
        >
          Clear Filters
        </button>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mt-4 sm:mt-6">
        {sortedCountries.map((country, id) => (
          <div
            key={id}
            onClick={() => setSelectedCountry(country)}
            className="min-w-0 border rounded-lg p-4 sm:p-5 shadow-md cursor-pointer hover:shadow-lg transition-shadow break-words text-sm sm:text-base bg-white dark:bg-black text-black dark:text-white border-black dark:border-white"
          >
            <div className="text-5xl sm:text-6xl mb-3 sm:mb-4">
              {country.flag.emoji}
            </div>

            <h2 className="text-lg sm:text-xl font-bold">
              {country.names.common}
            </h2>

            <p>
              Population: {country.population?.toLocaleString()}
            </p>

            <p>Region: {country.region}</p>

            <p>
              Capital: {country.capitals?.map((c) => c.name).join(", ") || "N/A"}
            </p>
          </div>
        ))}

        {selectedCountry && (
          <div
            onClick={() => setSelectedCountry(null)}
            className="fixed inset-0 bg-black/50 dark:bg-white/20 flex items-center justify-center z-50 p-3 sm:p-6 select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-black text-black dark:text-white border border-black dark:border-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 w-full max-w-sm sm:max-w-lg lg:max-w-xl relative max-h-[90dvh] overflow-y-auto"
            >

              <button
                onClick={() => setSelectedCountry(null)}
                className="absolute top-2 sm:top-3 right-3 sm:right-4 text-2xl sm:text-3xl cursor-pointer text-black dark:text-white hover:text-black/50 dark:hover:text-white/50"
              >
                ×
              </button>

              <div className="text-6xl sm:text-7xl lg:text-8xl text-center mb-3 sm:mb-4"> {selectedCountry.flag.emoji || "🌐"}</div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center mb-4 sm:mb-6">{selectedCountry.names.common}</h1>

              <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
                <p>
                  <strong>Official Name: </strong>
                  {selectedCountry.names.official}
                </p>

                <p>
                  <strong>Population: </strong>
                  {selectedCountry.population?.toLocaleString()}
                </p>

                <p>
                  <strong>Region: </strong>
                  {selectedCountry.region}
                </p>

                <p>
                  <strong>Subregion: </strong>
                  {selectedCountry.subregion}
                </p>

                <p>
                  <strong>Capital: </strong>
                  {selectedCountry.capitals
                    ?.map((c) => c.name)
                    .join(", ") || "N/A"}
                </p>

                <p>
                  <strong>Area: </strong>
                  {selectedCountry.area?.kilometers?.toLocaleString()} km²
                </p>

                <p>
                  <strong>Timezones: </strong>
                  {selectedCountry.timezones?.join(", ") || "N/A"}
                </p>
              </div>

              <h2 className="text-lg sm:text-xl font-bold mt-4 sm:mt-6 mb-2 sm:mb-3">
                Border Countries
              </h2>

              <div className="flex flex-wrap gap-2">
                {selectedCountry.borders?.map((code) => (
                  <button
                    key={code}
                    onClick={() => getBorderCountry(code)}
                    disabled={!countries.some(
                      (c) => c.codes.alpha_3 === code
                    )}
                    className="border rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm lg:text-base cursor-pointer bg-white dark:bg-black text-black dark:text-white border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {countries.find(
                      (c) => c.codes.alpha_3 === code
                    )?.names.common || code}
                  </button>
                ))}

                {!selectedCountry.borders?.length && (
                  <p>No border countries</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
