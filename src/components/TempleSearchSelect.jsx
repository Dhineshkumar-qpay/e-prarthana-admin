import { useEffect, useMemo, useRef, useState } from 'react';
import { apiService } from '../services/api_service';
import { SearchableSelect } from './SearchableSelect';

export function TempleSearchSelect({
  id,
  value,
  temples = [],
  valueMode = 'name',
  selectedLabelFallback = '',
  onChange,
  placeholder = 'Select or search temple',
  searchPlaceholder = 'Type 3+ letters to search temple...',
  hasError = false,
  allowClear = false,
  allowCustom = false,
  disabled = false,
  ariaLabel = 'Select Temple',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [apiResults, setApiResults] = useState(null);
  const [selectedTempleCache, setSelectedTempleCache] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const timerRef = useRef(null);
  const activeQueryRef = useRef('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSearchChange = (nextQuery) => {
    setSearchQuery(nextQuery);
    const trimmed = String(nextQuery || '').trim();
    activeQueryRef.current = trimmed;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (trimmed.length < 3) {
      setApiResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await apiService.searchTemples(trimmed);
        if (activeQueryRef.current === trimmed) {
          setApiResults(res.temples);
        }
      } catch {
        if (activeQueryRef.current === trimmed) {
          setApiResults([]);
        }
      } finally {
        if (activeQueryRef.current === trimmed) {
          setIsSearching(false);
        }
      }
    }, 250);
  };

  const baseTemples = useMemo(
    () => (Array.isArray(temples) ? temples : []),
    [temples]
  );

  const isRemoteActive = searchQuery.trim().length >= 3 && apiResults !== null;

  const searchedTemples = useMemo(
    () => (isRemoteActive && Array.isArray(apiResults) ? apiResults : []),
    [apiResults, isRemoteActive]
  );

  const options = useMemo(() => {
    if (!isRemoteActive) return [];
    return searchedTemples.map((t) => {
      const name = t.templename || t.templeName || '';
      const sub = t.nearestdown || t.district || t.city || '';
      return {
        value: valueMode === 'id' ? String(t.id) : name,
        label: valueMode === 'id' && sub ? `${name} (${sub})` : name,
      };
    });
  }, [isRemoteActive, searchedTemples, valueMode]);

  const resolvedSelectedLabel = useMemo(() => {
    if (!value) return '';
    if (
      selectedTempleCache &&
      (valueMode === 'id'
        ? String(selectedTempleCache.id) === String(value)
        : String(
            selectedTempleCache.templename || selectedTempleCache.templeName || ''
          ).toLowerCase() === String(value).toLowerCase())
    ) {
      const name =
        selectedTempleCache.templename || selectedTempleCache.templeName || '';
      const sub =
        selectedTempleCache.nearestdown ||
        selectedTempleCache.district ||
        selectedTempleCache.city ||
        '';
      return valueMode === 'id' && sub ? `${name} (${sub})` : name;
    }

    const fromBase = baseTemples.find((t) =>
      valueMode === 'id'
        ? String(t.id) === String(value)
        : String(t.templename || t.templeName || '').toLowerCase() ===
          String(value).toLowerCase()
    );
    if (fromBase) {
      const name = fromBase.templename || fromBase.templeName || '';
      const sub = fromBase.nearestdown || fromBase.district || fromBase.city || '';
      return valueMode === 'id' && sub ? `${name} (${sub})` : name;
    }

    return selectedLabelFallback || String(value);
  }, [baseTemples, selectedLabelFallback, selectedTempleCache, value, valueMode]);

  const handleSelect = (nextValue) => {
    if (!nextValue) {
      setSelectedTempleCache(null);
      onChange('', null);
      return;
    }
    const matched =
      searchedTemples.find((t) =>
        valueMode === 'id'
          ? String(t.id) === String(nextValue)
          : String(t.templename || t.templeName || '').toLowerCase() ===
            String(nextValue || '').toLowerCase()
      ) ||
      baseTemples.find((t) =>
        valueMode === 'id'
          ? String(t.id) === String(nextValue)
          : String(t.templename || t.templeName || '').toLowerCase() ===
            String(nextValue || '').toLowerCase()
      ) ||
      null;

    if (matched) {
      setSelectedTempleCache(matched);
    }
    onChange(nextValue, matched);
  };

  return (
    <SearchableSelect
      id={id}
      value={value}
      selectedLabel={resolvedSelectedLabel}
      options={options}
      onChange={handleSelect}
      onSearchChange={handleSearchChange}
      skipLocalFilter
      isLoading={isSearching}
      loadingMessage="Searching temples..."
      emptyMessage={
        searchQuery.trim().length >= 3
          ? 'No temples found for search'
          : 'Type at least 3 letters to search temples'
      }
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      hasError={hasError}
      allowClear={allowClear}
      allowCustom={allowCustom}
      disabled={disabled}
      ariaLabel={ariaLabel}
    />
  );
}
