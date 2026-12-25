'use client';

import { Mic } from 'lucide-react';
import { ChangeEvent, FormEvent, ReactNode, useRef, useState } from 'react';

import {
  type ISearchOption,
  matchesSearch,
  Search,
  SearchActionButton,
  SearchButton,
} from '@/components/ui/search';

interface IServiceSuggestion {
  id: string;
  label: string;
  /** Department, after the name. */
  detail?: string;
}

interface IServiceSearchBoxProps {
  /** Page that shows the results. The query is sent to it as `?q=`. */
  action: string;
  defaultQuery?: string;
  placeholder?: string;
  /** Services to suggest while the person types. */
  suggestions?: IServiceSuggestion[];
  /** Set to `none` when your server already picked the suggestions for the typed text. */
  suggestionFilter?: 'contains' | 'none';
  /** Called as the person types, to load `suggestions`. */
  onQueryChange?: (query: string) => void;
  /** Handles the search in the page instead of loading `action`. */
  onSearch?: (query: string) => void;
  /** Handles a chosen suggestion. Without it the form is submitted with its name. */
  onSuggestionSelect?: (suggestion: IServiceSuggestion) => void;
  /** Adds a voice search button. */
  onVoiceSearch?: () => void;
  /** Starts with the suggestions showing, when `defaultQuery` is set. */
  defaultOpen?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

/** The search form of the portal. Works as a plain GET form before JavaScript loads. */
function ServiceSearchBox({
  action,
  defaultQuery = '',
  placeholder = 'Search for a service, scheme or certificate',
  suggestions,
  suggestionFilter = 'contains',
  onQueryChange,
  onSearch,
  onSuggestionSelect,
  onVoiceSearch,
  defaultOpen = false,
  loading,
  icon,
}: IServiceSearchBoxProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultQuery);
  const [open, setOpen] = useState(defaultOpen);
  const [shownDefault, setShownDefault] = useState(defaultQuery);

  // A new results page can arrive without a remount, so follow its query.
  if (defaultQuery !== shownDefault) {
    setShownDefault(defaultQuery);
    setQuery(defaultQuery);
  }

  const options = suggestions?.map(({ id, label, detail }) => ({
    value: id,
    label: detail ? `${label}, ${detail}` : label,
    icon,
  }));
  const matchCount =
    options?.filter(({ label }) => matchesSearch(label, query, suggestionFilter)).length ?? 0;
  const announceCount = open && query.trim() !== '' && matchCount > 0;

  const changeQuery = (next: string) => {
    setQuery(next);
    onQueryChange?.(next);
  };
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => changeQuery(event.target.value);
  const handleClear = () => changeQuery('');
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setOpen(false);
    if (!onSearch) return;
    event.preventDefault();
    onSearch(query.trim());
  };
  const handleSelect = ({ value }: ISearchOption) => {
    const suggestion = suggestions?.find(({ id }) => id === value);
    if (!suggestion) return;
    setQuery(suggestion.label);
    if (onSuggestionSelect) onSuggestionSelect(suggestion);
    else if (onSearch) onSearch(suggestion.label);
    else if (inputRef.current) {
      // The form reads the field, which React has not updated yet.
      inputRef.current.value = suggestion.label;
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form
      ref={formRef}
      role='search'
      action={action}
      method='get'
      onSubmit={handleSubmit}
      className='w-full'
    >
      <Search
        ref={inputRef}
        name='q'
        size='l'
        autoComplete='off'
        aria-label='Search for a service'
        placeholder={placeholder}
        value={query}
        onChange={handleChange}
        onClear={handleClear}
        options={options}
        filter={suggestionFilter}
        onSelect={handleSelect}
        open={open}
        onOpenChange={setOpen}
        loading={loading}
        actions={
          onVoiceSearch && (
            <SearchActionButton aria-label='Voice search' onClick={onVoiceSearch}>
              <Mic aria-hidden />
            </SearchActionButton>
          )
        }
        trailing={<SearchButton aria-label='Search' className='mobile:w-12' />}
      />
      <div role='status' className='sr-only'>
        {announceCount && `${matchCount} ${matchCount === 1 ? 'suggestion' : 'suggestions'}`}
      </div>
    </form>
  );
}

export type { IServiceSearchBoxProps, IServiceSuggestion };
export { ServiceSearchBox };
