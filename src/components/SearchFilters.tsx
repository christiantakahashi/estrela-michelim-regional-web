import { useState } from 'react';
import type {
  FilterOption,
  SearchFilters as FiltersType,
  SearchOptionsResponse,
} from '../api/client';
import {
  Button,
  ChipGroup,
  Select,
  type ChipOption,
  type SelectOption,
} from './ui';
import styles from './SearchFilters.module.css';

interface SearchFiltersProps {
  options: SearchOptionsResponse;
  filters: FiltersType;
  onChange: (updatedFilters: FiltersType) => void;
  onSearch: () => void;
  isLoading?: boolean;
}

const STAR_PATH =
  'M8 1.2l2.09 4.24 4.68.68-3.39 3.3.8 4.66L8 11.88 3.82 14.08l.8-4.66L1.23 6.12l4.68-.68z';

const PRICE_OPTIONS: SelectOption[] = [
  { value: '1', label: '$ — Econômico' },
  { value: '2', label: '$$ — Moderado' },
  { value: '3', label: '$$$ — Sofisticado' },
  { value: '4', label: '$$$$ — Alto padrão' },
];

function toOptions(items: FilterOption[] = []): SelectOption[] & ChipOption[] {
  return items.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));
}

export function SearchFilters({
  options,
  filters,
  onChange,
  onSearch,
  isLoading = false,
}: SearchFiltersProps) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  const selectedRating = filters.min_rating ?? null;
  const displayedRating = hoveredStar ?? selectedRating ?? 0;

  const hasOccasions = (filters.occasions?.length ?? 0) > 0;
  const hasVibes = (filters.vibes?.length ?? 0) > 0;
  const hasCuisines = (filters.cuisines?.length ?? 0) > 0;
  const hasAmenities = (filters.amenities?.length ?? 0) > 0;

  const activeFiltersCount =
    (filters.city_id ? 1 : 0) +
    (filters.price_range ? 1 : 0) +
    (filters.min_rating ? 1 : 0) +
    (filters.occasions?.length ?? 0) +
    (filters.vibes?.length ?? 0) +
    (filters.cuisines?.length ?? 0) +
    (filters.amenities?.length ?? 0);

  function handleStarClick(starValue: number) {
    const nextRating = selectedRating === starValue ? null : starValue;
    onChange({
      ...filters,
      min_rating: nextRating,
    });
  }

  function handleClearAll() {
    setHoveredStar(null);
    onChange({});
  }

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
    >
      {/* 1. Critérios principais em 3 colunas */}
      <div className={styles.primaryRow}>
        <Select
          label="Cidade"
          placeholder="Todas as cidades"
          options={toOptions(options.cities)}
          value={filters.city_id ? String(filters.city_id) : ''}
          onChange={(value) =>
            onChange({
              ...filters,
              city_id: value ? Number(value) : null,
            })
          }
        />

        <Select
          label="Faixa de preço"
          placeholder="Qualquer preço"
          options={PRICE_OPTIONS}
          value={filters.price_range ? String(filters.price_range) : ''}
          onChange={(value) =>
            onChange({
              ...filters,
              price_range: value ? Number(value) : null,
            })
          }
        />

        {/* Campo interativo de 5 estrelas para Nota Mínima */}
        <div className={styles.ratingField}>
          <span className={styles.ratingLabel} id="min-rating-label">
            Nota mínima
          </span>

          <div
            className={`${styles.ratingControl} ${
              selectedRating ? styles.ratingControlActive : ''
            }`}
            role="group"
            aria-labelledby="min-rating-label"
            onMouseLeave={() => setHoveredStar(null)}
          >
            <div className={styles.starsGroup}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= displayedRating;
                const isSelected = selectedRating === star;

                return (
                  <button
                    key={star}
                    type="button"
                    className={styles.starButton}
                    aria-label={`Nota mínima de ${star} ${
                      star === 1 ? 'estrela' : 'estrelas'
                    }`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredStar(star)}
                    onClick={() => handleStarClick(star)}
                  >
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className={
                        isFilled ? styles.starIconFilled : styles.starIconEmpty
                      }
                    >
                      <path d={STAR_PATH} />
                    </svg>
                  </button>
                );
              })}
            </div>

            <div className={styles.ratingMeta}>
              <span className={styles.ratingValue}>
                {displayedRating > 0 ? `${displayedRating},0+` : 'Qualquer'}
              </span>

              {selectedRating !== null && (
                <button
                  type="button"
                  className={styles.clearRatingBtn}
                  aria-label="Limpar nota mínima"
                  title="Limpar nota mínima"
                  onClick={() =>
                    onChange({
                      ...filters,
                      min_rating: null,
                    })
                  }
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Critérios de múltipla escolha em grid 2x2 */}
      <div className={styles.chipsSection}>
        <div
          className={`${styles.chipCard} ${
            hasOccasions ? styles.chipCardActive : ''
          }`}
        >
          <ChipGroup
            label="Ocasião"
            options={toOptions(options.occasions)}
            value={(filters.occasions || []).map(String)}
            onChange={(values) =>
              onChange({ ...filters, occasions: values.map(Number) })
            }
          />
        </div>

        <div
          className={`${styles.chipCard} ${
            hasVibes ? styles.chipCardActive : ''
          }`}
        >
          <ChipGroup
            label="Vibe do lugar"
            options={toOptions(options.vibes)}
            value={(filters.vibes || []).map(String)}
            onChange={(values) =>
              onChange({ ...filters, vibes: values.map(Number) })
            }
          />
        </div>

        <div
          className={`${styles.chipCard} ${
            hasCuisines ? styles.chipCardActive : ''
          }`}
        >
          <ChipGroup
            label="Culinária"
            options={toOptions(options.cuisines)}
            value={(filters.cuisines || []).map(String)}
            onChange={(values) =>
              onChange({ ...filters, cuisines: values.map(Number) })
            }
          />
        </div>

        <div
          className={`${styles.chipCard} ${
            hasAmenities ? styles.chipCardActive : ''
          }`}
        >
          <ChipGroup
            label="Comodidades"
            options={toOptions(options.amenities)}
            value={(filters.amenities || []).map(String)}
            onChange={(values) =>
              onChange({ ...filters, amenities: values.map(Number) })
            }
          />
        </div>
      </div>

      {/* 3. Barra de status e ações */}
      <div className={styles.actions}>
        <span
          className={`${styles.activeSummary} ${
            activeFiltersCount > 0 ? styles.activeSummaryHighlight : ''
          }`}
        >
          {activeFiltersCount > 0 && <span className={styles.statusDot} />}
          {activeFiltersCount === 0
            ? 'Nenhum filtro aplicado (mostra todos os elegíveis)'
            : `${activeFiltersCount} ${
                activeFiltersCount === 1
                  ? 'filtro selecionado'
                  : 'filtros selecionados'
              }`}
        </span>

        <div className={styles.actionButtons}>
          <Button
            variant="secondary"
            onClick={handleClearAll}
            disabled={isLoading || activeFiltersCount === 0}
          >
            Limpar filtros
          </Button>

          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Buscando...' : 'Buscar'}
          </Button>
        </div>
      </div>
    </form>
  );
}