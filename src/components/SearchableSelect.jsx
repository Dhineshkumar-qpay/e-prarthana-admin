import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDownIcon, SearchIcon } from './Icons';

function normalizeOptions(options) {
  return (options || []).map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
}

export function SearchableSelect({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled = false,
  hasError = false,
  variant = 'form',
  compact = false,
  allowClear = false,
  allowCustom = false,
  emptyMessage = 'No matching options',
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);

  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchTerm]);

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : value || '';

  const trimmedSearch = searchTerm.trim();
  const canUseCustom =
    allowCustom &&
    Boolean(trimmedSearch) &&
    !normalizedOptions.some(
      (opt) => opt.label.toLowerCase() === trimmedSearch.toLowerCase()
    );

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setSearchTerm('');
        setHighlightedIndex(0);
      }
      return next;
    });
  };

  const handleSelectOption = (nextVal) => {
    onChange(nextVal);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredOptions.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        setHighlightedIndex(
          (prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length
        );
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        handleSelectOption(filteredOptions[highlightedIndex].value);
      } else if (canUseCustom) {
        handleSelectOption(trimmedSearch);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`ss-container ${variant === 'toolbar' ? 'is-toolbar' : ''} ${
        compact ? 'is-compact' : ''
      }`}
      onKeyDown={handleKeyDown}
    >
      <button
        id={id}
        type="button"
        className={`ss-trigger ${isOpen ? 'is-open' : ''} ${hasError ? 'has-error' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel || placeholder}
      >
        <span className={`ss-value-text ${displayLabel ? '' : 'is-placeholder'}`}>
          {displayLabel || placeholder}
        </span>

        <span className="ss-trigger-icons">
          {allowClear && Boolean(value) && !disabled && (
            <span
              role="button"
              tabIndex={0}
              className="ss-clear-btn"
              onClick={handleClear}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleClear(e);
              }}
              aria-label="Clear selection"
            >
              &times;
            </span>
          )}
          <ChevronDownIcon className={`ss-chevron ${isOpen ? 'is-open' : ''}`} />
        </span>
      </button>

      {isOpen && (
        <div className="ss-menu" role="listbox" aria-label={ariaLabel || placeholder}>
          <div className="ss-search-wrap">
            <SearchIcon className="ss-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="ss-search-input"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setHighlightedIndex(0);
              }}
            />
          </div>

          <div className="ss-options-list">
            {filteredOptions.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={`${opt.value}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`ss-option ${isSelected ? 'is-selected' : ''} ${
                    !isSelected && isHighlighted ? 'is-highlighted' : ''
                  }`}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleSelectOption(opt.value)}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}

            {canUseCustom && (
              <button
                type="button"
                className="ss-option ss-option-custom"
                onClick={() => handleSelectOption(trimmedSearch)}
              >
                Use &ldquo;{trimmedSearch}&rdquo;
              </button>
            )}

            {filteredOptions.length === 0 && !canUseCustom && (
              <div className="ss-empty">{emptyMessage}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
