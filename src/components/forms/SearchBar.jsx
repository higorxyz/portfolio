import { Search, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

// Controlada por quem usa (value + onSearch): assim o "Limpar busca e
// filtros" do estado vazio também limpa o campo.
export const SearchBar = ({ value: searchTerm, onSearch, totalResults, placeholder, inputRef }) => {
  const { t } = useLanguage();
  const handleSearch = (value) => onSearch(value);

  const label = placeholder || t('projects.search');

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 rounded-lg border border-line-strong bg-bg-primary px-3.5 py-2.5 transition-colors focus-within:border-accent-trace">
        <Search className="w-4 h-4 shrink-0 text-text-secondary" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={searchTerm}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder={label}
          aria-label={label}
          className="flex-1 min-w-0 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => handleSearch('')}
            aria-label={t('projects.clearSearch')}
            className="p-1 rounded text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-signal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Sempre no DOM: leitores de tela só anunciam mudanças numa região
          de status que já existia. */}
      <p className="mt-2 min-h-4 font-mono text-xs text-text-secondary empty:mt-0 empty:min-h-0" role="status">
        {searchTerm
          ? totalResults === 0
            ? t('projects.noResults')
            : totalResults === 1
              ? t('projects.oneResult')
              : t('projects.multipleResults').replace('{count}', totalResults)
          : ''}
      </p>
    </div>
  );
};
