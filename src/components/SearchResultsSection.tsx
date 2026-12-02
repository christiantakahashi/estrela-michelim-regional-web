import type { SearchResponse } from '../api/types'
import { ResultList } from './ResultList'
import { EmptyState } from './ui'


const FILTER_LABELS: Record<string, string> = {
  city_id: 'cidade',
  occasions: 'ocasião',
  vibes: 'vibe',
  cuisines: 'culinária',
  price_range: 'preço',
  min_rating: 'nota mínima',
  amenities: 'comodidades',
}

type SearchResultsSectionProps = {
  hasSearched: boolean
  isSearching: boolean
  error: string | null
  data: SearchResponse | null
  onRetry: () => void
  onRemoveSuggestion: (fieldToRemove: string) => void
}

export function SearchResultsSection({
    
  hasSearched,
  isSearching,
  error,
  data,
  onRetry,
  onRemoveSuggestion,


}: SearchResultsSectionProps) {
  if (isSearching) {
    return (
      <div role="status">
        <EmptyState
          title="Buscando restaurantes..."
          description="Calculando a compatibilidade com os critérios selecionados."
        />
      </div>
    )
  }


  if (error) {
    return (
      <div role="alert">
        <EmptyState
          title="Não foi possível concluir a busca"
          description={error}
          action={{
            label: 'Tentar novamente',
            onClick: onRetry,
          }}
        />
      </div>
    )
  }

  if (!hasSearched) {
    return (
      <EmptyState
        title="O que você está planejando?"
        description="Selecione os critérios desejados acima ou clique em Buscar para listar todos os restaurantes disponíveis."
      />
    )
  }

  if (data && data.results.length === 0) {
    const suggestion = data.suggestion
    const label = suggestion
      ? (FILTER_LABELS[suggestion.remove] ?? suggestion.remove)
      : ''
    const returnText = suggestion
      ? suggestion.would_return === 1
        ? '1 restaurante volta'
        : `${suggestion.would_return} restaurantes voltam`
      : ''

    return (

      <EmptyState
        title="Nenhum restaurante encontrado"
        description={
          suggestion
            ? `Nenhum local atendeu a todos os filtros juntos. Remova ${label}: ${returnText}.`
            : 'Tente flexibilizar a faixa de preço, a cidade ou remover alguns filtros.'
        }
        action={
          suggestion
            ? {
                label: `Remover ${label}`,
                onClick: () => onRemoveSuggestion(suggestion.remove),
              }
            : undefined
        }
      />
    )
  }

  if (data && data.results.length > 0) {
    return <ResultList ordering={data.ordering} results={data.results} />
  }

  return null
}