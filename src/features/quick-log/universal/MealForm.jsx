import { getFoodIconAsset } from '@/design/foodIconAssets';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { FOOD_ICON_OPTIONS } from '@/domain/foodIcons';
import { limitNumericInput, limitTextInput } from '@/lib/forms/inputBounds';
import { Action, Choices, Copy, Field, Sheet, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import { pickFoodPhoto } from './pickFoodPhoto';

const numericFields = [['proteinG', 'Protein (g)', 'mealProteinG'], ['carbsG', 'Carbs (g)', 'mealCarbsG'], ['fatG', 'Fat (g)', 'mealFatG'], ['kcal', 'Calories', 'mealCalories']];
export default function MealForm({ form, onFieldChange, disabled = false, recommendedCalories = 0, showSaveAsTemplate = false, saveAsTemplateChecked = false, onToggleSaveAsTemplate, saveAsTemplateInfoText = '', onBeforeFoodImagePhotoAction, onPhotoBusyChange }) {
  const [iconsOpen, setIconsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState('');
  const servingsKey = Object.hasOwn(form, 'servings') ? 'servings' : 'defaultServings';
  async function photo(camera) {
    if (photoBusy || disabled) return;
    setPhotoBusy(true); onPhotoBusyChange?.(true); setError('');
    try {
      if (onBeforeFoodImagePhotoAction) {
        const permission = await onBeforeFoodImagePhotoAction();
        if (permission === false || permission?.allowed === false) return;
      }
      const result = await pickFoodPhoto(camera);
      if (result) { onFieldChange('foodImage', result.foodImage); onFieldChange('pendingFoodImage', result.pendingFoodImage); onFieldChange('foodIconId', ''); }
    } catch (caught) { setError(caught?.message || 'Unable to choose this food photo.'); }
    finally { setPhotoBusy(false); onPhotoBusyChange?.(false); }
  }
  return <View style={{ gap: 18 }}>
    <Field label="Food name" value={form.name || ''} onChange={value => onFieldChange('name', limitTextInput(value, 'foodName'))} disabled={disabled} />
    <Choices label="Meal" value={form.category} options={['breakfast', 'lunch', 'dinner', 'snack'].map(key => ({ key, label: key[0].toUpperCase() + key.slice(1) }))} onChange={value => onFieldChange('category', value)} disabled={disabled} />
    <Field label="Servings" numeric value={String(form[servingsKey] ?? '')} onChange={value => onFieldChange(servingsKey, limitNumericInput(value, 'mealServings'))} disabled={disabled} />
    {numericFields.map(([key, label, bound]) => <Field key={key} label={label} numeric value={String(form[key] ?? '')} disabled={disabled} onChange={value => onFieldChange(key, limitNumericInput(value, bound))} />)}
    <Copy muted>{recommendedCalories} kcal calculated from macros. You can enter the calories shown on a food label.</Copy>
    <Field label="Description (optional)" value={form.description || ''} onChange={value => onFieldChange('description', limitTextInput(value, 'mealDescription'))} multiline disabled={disabled} />
    <Copy muted>Photo or icon</Copy>
    {form.foodImage?.previewUrl ? <Image source={{ uri: form.foodImage.previewUrl }} accessibilityLabel="Selected food photo" style={{ width: 100, height: 100, borderRadius: 18 }} /> : null}
    {form.foodIconId ? <Copy>{FOOD_ICON_OPTIONS.find(icon => icon.id === form.foodIconId)?.label || 'Food icon selected'}</Copy> : null}
    <View style={styles.row}><Action label={photoBusy ? 'Preparing photo…' : 'Choose photo'} disabled={disabled || photoBusy} onPress={() => photo(false)} /><Action label="Take photo" disabled={disabled || photoBusy} onPress={() => photo(true)} /><Action label="Choose icon" disabled={disabled || photoBusy} onPress={() => setIconsOpen(true)} />{form.foodImage || form.foodIconId ? <Action label="Remove image" disabled={disabled || photoBusy} onPress={() => { onFieldChange('foodImage', null); onFieldChange('pendingFoodImage', null); onFieldChange('foodIconId', ''); }} /> : null}</View>
    {error ? <Copy>{error}</Copy> : null}
    {showSaveAsTemplate ? <><Choices label="Save for next time" value={saveAsTemplateChecked ? 'yes' : 'no'} options={[{ key: 'no', label: 'Just log it' }, { key: 'yes', label: 'Save as meal' }]} onChange={value => onToggleSaveAsTemplate?.(value === 'yes')} disabled={disabled} /><Copy muted>{saveAsTemplateInfoText}</Copy></> : null}
    <Sheet open={iconsOpen} title="Choose a food icon" onClose={() => setIconsOpen(false)}><Field label="Search icons" value={search} onChange={setSearch} /><View style={styles.row}>{FOOD_ICON_OPTIONS.filter(icon => [icon.label, ...(icon.keywords || [])].join(' ').toLowerCase().includes(search.toLowerCase())).map(icon => <View key={icon.id} style={{ width: 130, gap: 6, alignItems: 'center' }}><Image source={getFoodIconAsset(icon.id)} style={{ width: 48, height: 48 }} resizeMode="contain" /><Action label={icon.label} selected={form.foodIconId === icon.id} onPress={() => { onFieldChange('foodImage', null); onFieldChange('pendingFoodImage', null); onFieldChange('foodIconId', icon.id); setIconsOpen(false); }} /></View>)}</View></Sheet>
  </View>;
}
