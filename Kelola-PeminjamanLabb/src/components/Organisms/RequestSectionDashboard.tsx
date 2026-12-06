
import React from "react";
import {
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";

import SectionHeaderDashboard from "../Molecules/SectionHeaderDashboard";
import RequestCard from "./RequestCardDahboard";

type RequestStatus = "Accepted" | "Pending" | "Reject";

type RequestItem = {
  id: string;
  lab: string;
  date: string;
  time: string;
  teacherName: string;
  status: RequestStatus;
  icon: React.ComponentProps<
    typeof import("@expo/vector-icons").MaterialCommunityIcons
  >["name"];
};

interface RequestSectionDashboardProps {
  title: string;
  items: RequestItem[];
  onRequestPress: (item: RequestItem) => void;
  onHeaderPress?: () => void;
  showArrow?: boolean;
  style?: ViewStyle;
}

export default function RequestSectionDashboard({
  title,
  items,
  onRequestPress,
  onHeaderPress,
  showArrow = false,
  style,
}: RequestSectionDashboardProps) {
  return (
    <View style={[styles.section, style]}>
      <View style={styles.header}>
        <SectionHeaderDashboard
          title={title}
          onPress={showArrow ? onHeaderPress : undefined}
          showArrow={showArrow}
        />
      </View>

      <View style={styles.requestList}>
        {items.map((item) => (
          <RequestCard
            key={item.id}
            item={item}
            onPress={onRequestPress}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    marginBottom: 18,
  },

  header: {
    width: "100%",
    marginBottom: 14,
  },

  requestList: {
    width: "100%",
    gap: 10,
  },
});
