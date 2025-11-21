import { useState, useEffect, useRef } from 'react';
import { Cave } from '../types/cave';
import './SearchAutocomplete.css';

interface SearchAutocompleteProps {
  caves: Cave[];
  value: string;
  onChange: (value: string) => void;
  onCaveSelect?: (cave: Cave) => void;
}

interface Suggestion {
  type: 'cave' | 'state' | 'feature' | 'cave_type';
  label: string;
  sublabel?: string;
  cave?: Cave;
}

const SearchAutocomplete = ({ caves, value, onChange, onCaveSelect }: SearchAutocompleteProps) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate suggestions based on search query
  useEffect(() => {
    if (!value || value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const query = value.toLowerCase().trim();
    const newSuggestions: Suggestion[] = [];

    // Add cave name suggestions
    caves.forEach(cave => {
      if (cave.name.toLowerCase().includes(query)) {
        newSuggestions.push({
          type: 'cave',
          label: cave.name,
          sublabel: `${cave.state}, ${cave.country}`,
          cave
        });
      }
    });

    // Add unique state suggestions
    const states = new Set<string>();
    caves.forEach(cave => {
      if (cave.state.toLowerCase().includes(query) && !states.has(cave.state)) {
        states.add(cave.state);
        newSuggestions.push({
          type: 'state',
          label: cave.state,
          sublabel: `${caves.filter(c => c.state === cave.state).length} caves`
        });
      }
    });

    // Add cave type suggestions
    const caveTypes = new Set<string>();
    caves.forEach(cave => {
      if (cave.cave_type && cave.cave_type.toLowerCase().includes(query) && !caveTypes.has(cave.cave_type)) {
        caveTypes.add(cave.cave_type);
        newSuggestions.push({
          type: 'cave_type',
          label: cave.cave_type,
          sublabel: `${caves.filter(c => c.cave_type === cave.cave_type).length} caves`
        });
      }
    });

    // Add feature suggestions
    const features = new Set<string>();
    caves.forEach(cave => {
      cave.features?.forEach(feature => {
        if (feature.toLowerCase().includes(query) && !features.has(feature)) {
          features.add(feature);
          newSuggestions.push({
            type: 'feature',
            label: feature,
            sublabel: `Feature`
          });
        }
      });
    });

    // Limit to 10 suggestions
    setSuggestions(newSuggestions.slice(0, 10));
    setShowSuggestions(newSuggestions.length > 0);
  }, [value, caves]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setHighlightedIndex(-1);
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    if (suggestion.type === 'cave' && suggestion.cave && onCaveSelect) {
      onCaveSelect(suggestion.cave);
      setShowSuggestions(false);
    } else {
      onChange(suggestion.label);
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[highlightedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;

    const index = text.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) return text;

    return (
      <>
        {text.substring(0, index)}
        <span className="highlight">{text.substring(index, index + query.length)}</span>
        {text.substring(index + query.length)}
      </>
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'cave':
        return '🏔️';
      case 'state':
        return '📍';
      case 'feature':
        return '✨';
      case 'cave_type':
        return '🪨';
      default:
        return '🔍';
    }
  };

  return (
    <div className="search-autocomplete" ref={wrapperRef}>
      <input
        type="text"
        placeholder="Search by name, location, or features..."
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => value.trim().length >= 2 && setSuggestions.length > 0 && setShowSuggestions(true)}
        className="search-input"
      />

      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((suggestion, index) => (
            <div
              key={`${suggestion.type}-${suggestion.label}-${index}`}
              className={`suggestion-item ${index === highlightedIndex ? 'highlighted' : ''}`}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <span className="suggestion-icon">{getIcon(suggestion.type)}</span>
              <div className="suggestion-content">
                <div className="suggestion-label">
                  {highlightMatch(suggestion.label, value)}
                </div>
                {suggestion.sublabel && (
                  <div className="suggestion-sublabel">{suggestion.sublabel}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;
