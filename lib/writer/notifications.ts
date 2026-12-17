import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function scheduleDailyWritingReminder(hour = 20, minute = 0): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const current = await Notifications.getPermissionsAsync();
  const permission = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!permission.granted) return false;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("writing", {
      name: "Yazma hatırlatmaları",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF775F",
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "TentiWriter",
      body: "Bugünün cümleleri seni bekliyor. Bir sahne daha yaz.",
      sound: "default",
      ...(Platform.OS === "android" ? { channelId: "writing" } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
  return true;
}

export async function cancelWritingReminder(): Promise<void> {
  if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync();
}
