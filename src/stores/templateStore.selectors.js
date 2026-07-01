import { useTemplateStore } from './templateStore';

const EMPTY_ARRAY = Object.freeze([]);

function getTemplates(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

export function selectTemplates() {
  return getTemplates(useTemplateStore.getState().templates);
}

export function selectTemplatesLoading() {
  return Boolean(useTemplateStore.getState().templatesLoading);
}

export function selectTemplateSaving() {
  return Boolean(useTemplateStore.getState().templateSaving);
}

export function selectTemplateDeleting() {
  return Boolean(useTemplateStore.getState().templateDeleting);
}

export function selectTemplateError() {
  return useTemplateStore.getState().templateError || '';
}

export function useTemplates() {
  return useTemplateStore((state) => getTemplates(state.templates));
}

export function useTemplatesLoading() {
  return useTemplateStore((state) => Boolean(state.templatesLoading));
}

export function useTemplateSaving() {
  return useTemplateStore((state) => Boolean(state.templateSaving));
}

export function useTemplateDeleting() {
  return useTemplateStore((state) => Boolean(state.templateDeleting));
}

export function useTemplateError() {
  return useTemplateStore((state) => state.templateError || '');
}

export function useLoadTemplatesAction() {
  return useTemplateStore((state) => state.loadTemplates);
}

export function useAddTemplateAction() {
  return useTemplateStore((state) => state.addTemplate);
}

export function useUpdateTemplateAction() {
  return useTemplateStore((state) => state.updateTemplate);
}

export function useSetTemplateFavoriteAction() {
  return useTemplateStore((state) => state.setTemplateFavorite);
}

export function useRemoveTemplateAction() {
  return useTemplateStore((state) => state.removeTemplate);
}

export function useClearTemplateErrorAction() {
  return useTemplateStore((state) => state.clearTemplateError);
}

export function useClearTemplatesAction() {
  return useTemplateStore((state) => state.clearTemplates);
}
