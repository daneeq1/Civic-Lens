/** Catalogue from lib/core/services/open_data_service.dart. */
import catalogue from '../data/datasets.json'

export interface DataSetDefinition {
  id: string
  title: string
  description: string
  category: string
  source: string
  sourceUrl: string
  format: string
  tags: string[]
  region: string
  license: string
}

export const DATA_CATEGORIES: readonly { name: string; description: string }[] = catalogue.categories
export const DATASETS: readonly DataSetDefinition[] = catalogue.datasets
/** The only dataset CivicLens itself produces; the others belong to other agencies. */
export const CIVIC_ISSUES_DATASET_ID = 'ds_civic_issues'
