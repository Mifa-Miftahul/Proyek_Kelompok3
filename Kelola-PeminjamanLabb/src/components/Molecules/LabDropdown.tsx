
import React, { useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import FormLabel from "./FormLabel";
import InputError from "./InputError";

export type Laboratory = {
  id: string;
  name: string;
  capacity: number;
};

type Props = {
  laboratories: Laboratory[];
  selectedLab: Laboratory | null;
  onSelect: (lab: Laboratory) => void;
  error?: string;
};

const C = {
  blue: "#2859D8",
  navy: "#173B91",
  heading: "#132445",
  muted: "#74829A",
  border: "#DCE5F3",
  surface: "#F8FAFF",
  selected: "#E8EFFF",
  red: "#CE4653",
};

// Mengaktifkan animasi layout pada
// Android yang mendukungnya.
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function LabDropdown({
  laboratories,
  selectedLab,
  onSelect,
  error,
}: Props) {
  const [visible, setVisible] = useState(false);

  const toggleDropdown = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );
    setVisible((previous) => !previous);
  };

  const chooseLab = (lab: Laboratory) => {
    onSelect(lab);

    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );
    setVisible(false);
  };

  return (
    <View style={styles.container}>
      <FormLabel
        label="Laboratorium"
        required
      />

      <Pressable
        onPress={toggleDropdown}
        accessibilityRole="button"
        accessibilityLabel="Pilih laboratorium"
        accessibilityState={{ expanded: visible }}
        style={({ pressed }) => [
          styles.trigger,
          visible && styles.triggerFocused,
          !!error && styles.errorBorder,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.triggerIcon}>
          <MaterialCommunityIcons
            name="monitor"
            size={21}
            color={C.blue}
          />
        </View>

        <View style={styles.triggerContent}>
          <Text
            style={[
              styles.selectedText,
              !selectedLab && styles.placeholder,
            ]}
            numberOfLines={2}
          >
            {selectedLab?.name ??
              "Pilih laboratorium"}
          </Text>

          {selectedLab ? (
            <Text style={styles.capacity}>
              Kapasitas maksimal{" "}
              {selectedLab.capacity} siswa
            </Text>
          ) : (
            <Text style={styles.hint}>
              Ketuk untuk melihat pilihan
            </Text>
          )}
        </View>

        <Ionicons
          name={
            visible
              ? "chevron-up"
              : "chevron-down"
          }
          size={20}
          color={
            visible ? C.blue : C.muted
          }
        />
      </Pressable>

      {visible && (
        <View style={styles.dropdown}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>
              Laboratorium tersedia
            </Text>

            <Text style={styles.dropdownCount}>
              {laboratories.length} lab
            </Text>
          </View>

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.optionScroll}
          >
            {laboratories.length === 0 ? (
              <Text style={styles.emptyText}>
                Belum ada laboratorium tersedia.
              </Text>
            ) : (
              laboratories.map((lab, index) => {
                const active =
                  selectedLab?.id === lab.id;

                return (
                  <Pressable
                    key={lab.id}
                    onPress={() => chooseLab(lab)}
                    accessibilityRole="button"
                    accessibilityLabel={`Pilih ${lab.name}`}
                    accessibilityState={{
                      selected: active,
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      active && styles.activeOption,
                      pressed && styles.pressed,
                      index ===
                        laboratories.length - 1 &&
                        styles.lastOption,
                    ]}
                  >
                    <View
                      style={[
                        styles.optionIcon,
                        active &&
                          styles.activeOptionIcon,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="monitor"
                        size={20}
                        color={
                          active
                            ? C.blue
                            : C.muted
                        }
                      />
                    </View>

                    <View style={styles.optionInfo}>
                      <Text
                        style={styles.optionName}
                        numberOfLines={2}
                      >
                        {lab.name}
                      </Text>

                      <View style={styles.capacityRow}>
                        <Ionicons
                          name="people-outline"
                          size={14}
                          color={C.muted}
                        />
                        <Text style={styles.optionCapacity}>
                          Kapasitas {lab.capacity} siswa
                        </Text>
                      </View>
                    </View>

                    <Ionicons
                      name={
                        active
                          ? "checkmark-circle"
                          : "ellipse-outline"
                      }
                      size={22}
                      color={
                        active
                          ? C.blue
                          : "#CBD5E1"
                      }
                    />
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      )}

      <InputError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 17,
  },

  trigger: {
    minHeight: 62,
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1.3,
    borderColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 11,
  },

  triggerFocused: {
    borderColor: C.blue,
    backgroundColor: "#FFFFFF",
  },

  errorBorder: {
    borderColor: C.red,
  },

  pressed: {
    opacity: 0.8,
  },

  triggerIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: C.selected,
    alignItems: "center",
    justifyContent: "center",
  },

  triggerContent: {
    flex: 1,
    minWidth: 0,
  },

  selectedText: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },

  placeholder: {
    color: "#8996AA",
    fontWeight: "500",
  },

  capacity: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },

  hint: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.border,
    marginTop: 8,
    overflow: "hidden",
  },

  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 12,
    backgroundColor: "#F3F6FD",
  },

  dropdownTitle: {
    color: C.heading,
    fontSize: 11,
    fontWeight: "800",
  },

  dropdownCount: {
    color: C.blue,
    fontSize: 10,
    fontWeight: "700",
  },

  optionScroll: {
    maxHeight: 260,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  activeOption: {
    backgroundColor: "#EFF4FF",
  },

  lastOption: {
    borderBottomWidth: 0,
  },

  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#F0F4F9",
    justifyContent: "center",
    alignItems: "center",
  },

  activeOptionIcon: {
    backgroundColor: "#D9E6FF",
  },

  optionInfo: {
    flex: 1,
    minWidth: 0,
  },

  optionName: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },

  capacityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },

  optionCapacity: {
    color: C.muted,
    fontSize: 10,
  },

  emptyText: {
    padding: 18,
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
  },
});
