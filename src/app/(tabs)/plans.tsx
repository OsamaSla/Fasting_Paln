import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../domain/plans';
import { PlanId } from '../../domain/types';
import { planDescriptionKey } from '../../services/i18n';
import { Button, Card, Field, Heading, Label, Muted, Screen, styles } from '../../components/AppUI';

export default function PlansScreen() {
  const { data, theme, rtl, t, selectPlan } = useApp();
  const [customHours, setCustomHours] = useState(String(data.customFastHours));
  const [message, setMessage] = useState('');
  const rowDirection = rtl ? 'row-reverse' : 'row';

  const choose = async (id: PlanId) => {
    const hours = Number(customHours);
    if (id === 'custom' && (!Number.isFinite(hours) || hours < 1 || hours > 72)) {
      setMessage(t('validDuration'));
      return;
    }
    await selectPlan(id, id === 'custom' ? hours : undefined);
    setMessage('');
  };

  return (
    <Screen>
      <Heading eyebrow={t('plan')}>{t('choosePlan')}</Heading>
      <Muted>{t('educational')}</Muted>
      {PLANS.map((plan) => {
        const selected = data.selectedPlanId === plan.id;
        return (
          <Card key={plan.id} style={selected ? { borderColor: theme.primary, borderWidth: 2 } : undefined}>
            <View style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={{ flex: 1 }}>
                <Text style={[local.name, { color: theme.text }]}>{plan.name}</Text>
                <Muted>{t(planDescriptionKey(plan.id))}</Muted>
              </View>
              <Button variant={selected ? 'primary' : 'secondary'} onPress={() => choose(plan.id)}>
                {selected ? '✓' : t('continue')}
              </Button>
            </View>
            {plan.id === 'custom' ? (
              <>
                <Label>{t('custom')}</Label>
                <Field value={customHours} onChangeText={setCustomHours} keyboardType="decimal-pad" placeholder="14" />
                <Muted>{t('hours')}</Muted>
              </>
            ) : null}
          </Card>
        );
      })}
      {message ? <Text style={{ color: theme.danger }}>{message}</Text> : null}
    </Screen>
  );
}

const local = StyleSheet.create({ name: { fontSize: 22, fontWeight: '700', marginBottom: 4 } });
