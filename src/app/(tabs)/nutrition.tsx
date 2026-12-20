import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../context/AppContext';
import { notify } from '../../services/feedback';
import { RECIPES } from '../../domain/nutrition';
import { localDateKey } from '../../domain/dates';
import { MealType } from '../../domain/types';
import { Button, Card, Field, Heading, Label, Muted, Screen, styles } from '../../components/AppUI';

const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function NutritionScreen() {
  const { data, now, t, theme, rtl, saveMeal, deleteMeal } = useApp();
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const dateKey = localDateKey(now);
  const meals = useMemo(() => data.meals.filter((meal) => localDateKey(meal.at) === dateKey), [data.meals, dateKey]);
  const total = meals.reduce((sum, meal) => sum + meal.calories, 0);
  const addMeal = async () => {
    const parsedCalories = Number(calories);
    if (!name.trim() || !Number.isFinite(parsedCalories) || parsedCalories <= 0) return;
    await saveMeal({ id: `${Date.now()}`, at: Date.now(), name: name.trim(), calories: Math.round(parsedCalories), mealType, note: '' });
    setName('');
    setCalories('');
  };
  return <Screen><Heading eyebrow={t('food')}>{t('meals')}</Heading><Card><View style={[styles.row, { flexDirection: rtl ? 'row-reverse' : 'row' }]}><View><Muted>{t('dailyCalories')}</Muted><Text style={[local.total, { color: theme.text }]}>{total}</Text></View><Text style={{ color: theme.primary, fontSize: 28 }}>◒</Text></View><View style={styles.chipRow}>{mealTypes.map((type) => <Pressable key={type} onPress={() => setMealType(type)} style={[styles.chip, { backgroundColor: mealType === type ? theme.primarySoft : theme.surfaceAlt }]}><Text style={[styles.chipText, { color: theme.primary }]}>{t(type)}</Text></Pressable>)}</View><Field value={name} onChangeText={setName} placeholder={t('mealName')} /><Field value={calories} onChangeText={setCalories} placeholder={t('calories')} keyboardType="number-pad" /><Button onPress={addMeal}>{t('addMeal')}</Button></Card><Card><Muted>{t('scanFood')}</Muted><View style={[styles.row, { flexDirection: rtl ? 'row-reverse' : 'row' }]}><Button variant="secondary" onPress={() => notify(t('barcode'), t('comingSoon'))}>{t('barcode')}</Button><Button variant="secondary" onPress={() => notify(t('aiScan'), t('comingSoon'))}>{t('aiScan')}</Button></View></Card><Heading>{t('today')}</Heading>{meals.length === 0 ? <Muted>{t('noEntries')}</Muted> : meals.map((meal) => <Card key={meal.id}><View style={[styles.row, { flexDirection: rtl ? 'row-reverse' : 'row' }]}><View><Text style={[local.mealName, { color: theme.text }]}>{meal.name}</Text><Muted>{t(meal.mealType)} · {meal.calories} {t('calories')}</Muted></View><Pressable onPress={() => deleteMeal(meal.id)}><Text style={{ color: theme.danger, fontWeight: '700' }}>{t('delete')}</Text></Pressable></View></Card>)}<Heading>{t('recipes')}</Heading>{RECIPES.map((recipe) => <Card key={recipe.id}><Text style={[local.mealName, { color: theme.text }]}>{t(recipe.nameKey)}</Text><Muted>{recipe.calories} {t('calories')} · {recipe.minutes} {t('minutes')}</Muted></Card>)}<Card><Label>{t('insight')}</Label><Muted>{t('insightCopy')}</Muted></Card></Screen>;
}

const local = StyleSheet.create({ total: { fontSize: 32, fontWeight: '700', marginTop: 4 }, mealName: { fontSize: 17, fontWeight: '700', marginBottom: 4 } });

