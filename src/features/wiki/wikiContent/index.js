import { adminNotesArticle } from './adminNotes';
import { billingArticle } from './billing';
import { calculationsArticle } from './calculations';
import { coreConceptsArticle } from './coreConcepts';
import { cssAndUiSystemArticle } from './cssAndUiSystem';
import { dataModelArticle } from './dataModel';
import { enginesAndLogicArticle } from './enginesAndLogic';
import { productOverviewArticle } from './productOverview';
import { screensArticle } from './screens';
import { technicalDictionaryArticle } from './technicalDictionary';

export const wikiArticles = Object.freeze([
  productOverviewArticle,
  coreConceptsArticle,
  calculationsArticle,
  enginesAndLogicArticle,
  screensArticle,
  dataModelArticle,
  billingArticle,
  cssAndUiSystemArticle,
  technicalDictionaryArticle,
  adminNotesArticle,
]);

export const wikiArticleById = Object.freeze(
  Object.fromEntries(wikiArticles.map((article) => [article.id, article]))
);
