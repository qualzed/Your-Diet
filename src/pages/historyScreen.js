import { StyleSheet, Text, View, TouchableOpacity, FlatList } from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import * as appStyle from './styles/main.js';
import { useFonts } from 'expo-font';
import { isUserLoggedIn } from '../account/user.js';
import { API_URL } from '../api/main.js';
import { mainStyles } from './styles/main.js';

export async function writeUserFoodHistory(userID, foodID, grams, calories, protein, fat, carbs) {
  try {
    const response = await fetch(`${API_URL}/writeHistory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userID: parseInt(userID) || 1,
        foodID: parseInt(foodID) || 0,
        grams: parseInt(grams) || 0,
        calories: parseFloat(calories) || 0,
        proteins: parseFloat(protein) || 0,
        fats: parseFloat(fat) || 0,
        carbs: parseFloat(carbs) || 0
      })
    });

    return await response.json();
  } catch (error) {
    console.error('Ошибка при отправке запроса на бэкенд: ', error);
    return null;
  }
}

export default function HistoryScreen() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [historyType, setHistoryType] = useState(0);
  const [foodHistory, addFoodHistory] = useState([
    // { id: '1', food: 'Курица', grams: 150.0, calories: 224.4, proteins: 22.9, fats: 1.4, carbs: 17.2 }
  ]);

  useFonts({ Exo: require('./../../assets/fonts/Exo2-Regular.ttf') });

  useFocusEffect(
    useCallback(() => {
      async function check() {
        setIsLoggedIn(await isUserLoggedIn());
      }
      
      check();
    }, [])
  );

  const periods = [
    { id: 0, title: 'Последние 7 дней', description: 'История питания за неделю' },
    { id: 1, title: 'Последние 15 дней', description: 'История питания за 15 дней' },
    { id: 2, title: 'Последние 30 дней', description: 'История питания за месяц' }
  ];

  const renderHistoryItem = ({ item }) => (
    <View style={styles.historyItem}>
      <Text style={styles.foodName}>{item.food}</Text>
      <Text style={styles.foodData}>{item.grams} г · {item.calories} ккал · Б: {item.proteins} г · Ж: {item.fats} г · У: {item.carbs} г</Text>
      <Text style={styles.arrowText}>›</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {!isLoggedIn ? (
        <View style={styles.mustAuth}>
          <Text style={mainStyles.centeredText}>
            Вы должны быть авторизованы для просмотра своей истории.
          </Text>
        </View>
      ) : (
        <FlatList
          data={foodHistory}
          renderItem={renderHistoryItem}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View>
              <View style={styles.header}>
                <Text style={styles.title}>История питания</Text>
                <Text style={styles.subtitle}>Здесь собрана информация о твоём питании за выбранный период</Text>
              </View>

              <View style={styles.periodSection}>
                <Text style={styles.sectionTitle}>Выбери период</Text>
                <View style={styles.periodList}>
                  {periods.map(period => (
                    <TouchableOpacity key={period.id} style={styles.periodButton} onPress={() => setHistoryType(period.id)} activeOpacity={0.75}>
                      <View style={styles.periodInfo}>
                        <Text style={styles.periodTitle}>{period.title}</Text>
                        <Text style={styles.periodDescription}>{period.description}</Text>
                      </View>
                      <Text style={styles.periodArrow}>›</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.historyHeader}>
                <Text style={styles.sectionTitle}>Записи питания</Text>
                <Text style={styles.historyCount}>{foodHistory.length} записей</Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Пока здесь пусто</Text>
              <Text style={styles.emptyDescription}>Добавленные продукты будут отображаться здесь</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appStyle.BG_COLOR
  },
  mustAuth: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 35
  },
  header: {
    marginBottom: 35
  },
  title: {
    color: appStyle.WHITE,
    fontSize: 28,
    fontFamily: 'Exo',
    marginBottom: 10
  },
  subtitle: {
    color: appStyle.WHITE,
    opacity: 0.55,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'Exo'
  },
  periodSection: {
    marginBottom: 32
  },
  sectionTitle: {
    color: appStyle.WHITE,
    fontSize: 19,
    fontFamily: 'Exo',
    marginBottom: 16
  },
  periodList: {
    gap: 12
  },
  periodButton: {
    backgroundColor: appStyle.SURFACE,
    borderWidth: 1,
    borderColor: appStyle.BORDER,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  periodInfo: {
    flex: 1
  },
  periodTitle: {
    color: appStyle.WHITE,
    fontSize: 16,
    fontFamily: 'Exo',
    marginBottom: 5
  },
  periodDescription: {
    color: appStyle.WHITE,
    opacity: 0.45,
    fontSize: 12,
    fontFamily: 'Exo'
  },
  periodArrow: {
    color: appStyle.WHITE,
    opacity: 0.5,
    fontSize: 28,
    marginLeft: 12
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  historyCount: {
    color: appStyle.WHITE,
    opacity: 0.45,
    fontSize: 12,
    fontFamily: 'Exo'
  },
  historyItem: {
    backgroundColor: appStyle.SURFACE,
    borderWidth: 1,
    borderColor: appStyle.BORDER,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  foodName: {
    color: appStyle.WHITE,
    fontSize: 16,
    fontFamily: 'Exo'
  },
  foodData: {
    color: '#a8a8a8',
    fontSize: 14,
    fontFamily: 'Exo'
  },
  arrowText: {
    color: appStyle.WHITE,
    opacity: 0.4,
    fontSize: 25
  },
  emptyBox: {
    backgroundColor: appStyle.SURFACE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: appStyle.BORDER,
    padding: 28,
    alignItems: 'center'
  },
  emptyTitle: {
    color: appStyle.WHITE,
    fontSize: 17,
    fontFamily: 'Exo',
    marginBottom: 8
  },
  emptyDescription: {
    color: appStyle.WHITE,
    opacity: 0.45,
    fontSize: 13,
    fontFamily: 'Exo',
    textAlign: 'center',
    lineHeight: 20
  }
});