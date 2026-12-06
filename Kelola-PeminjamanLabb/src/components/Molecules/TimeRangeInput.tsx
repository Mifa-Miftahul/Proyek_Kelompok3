
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import FormLabel from "./FormLabel";
import InputError from "./InputError";

type Props = {
  startTime: string;
  endTime: string;
  onChangeStart: (value: string) => void;
  onChangeEnd: (value: string) => void;
  error?: string;
};

const C = {
  blue: "#2859D8",
  heading: "#132445",
  muted: "#74829A",
  border: "#DCE5F3",
  red: "#CE4653",
};

export default function TimeRangeInput({
  startTime,
  endTime,
  onChangeStart,
  onChangeEnd,
  error,
}: Props) {
  const [focusedField, setFocusedField] =
    useState<"start" | "end" | null>(null);

  return (
    <View style={styles.container}>
      <FormLabel
        label="Waktu Peminjaman"
        required
      />

      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.caption}>
            Jam Mulai
          </Text>

          <View
            style={[
              styles.inputWrapper,
              focusedField === "start" &&
                styles.focused,
              !!error && styles.errorBorder,
            ]}
          >
            <Ionicons
              name="time-outline"
              size={18}
              color={C.blue}
            />

            <TextInput
              value={startTime}
              onChangeText={onChangeStart}
              onFocus={() =>
                setFocusedField("start")
              }
              onBlur={() =>
                setFocusedField(null)
              }
              placeholder="08:00"
              placeholderTextColor="#94A3B8"
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              autoCorrect={false}
              accessibilityLabel="Jam mulai"
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.middle}>
          <Ionicons
            name="arrow-forward"
            size={17}
            color={C.blue}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.caption}>
            Jam Selesai
          </Text>

          <View
            style={[
              styles.inputWrapper,
              focusedField === "end" &&
                styles.focused,
              !!error && styles.errorBorder,
            ]}
          >
            <Ionicons
              name="time-outline"
              size={18}
              color={C.blue}
            />

            <TextInput
              value={endTime}
              onChangeText={onChangeEnd}
              onFocus={() =>
                setFocusedField("end")
              }
              onBlur={() =>
                setFocusedField(null)
              }
              placeholder="10:00"
              placeholderTextColor="#94A3B8"
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              autoCorrect={false}
              accessibilityLabel="Jam selesai"
              style={styles.input}
            />
          </View>
        </View>
      </View>

      {!error && (
        <Text style={styles.hint}>
          Gunakan format 24 jam (HH:MM).
        </Text>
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

  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
  },

  field: {
    flex: 1,
    minWidth: 0,
  },

  caption: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 8,
  },

  inputWrapper: {
    minHeight: 53,
    backgroundColor: "#F8FAFF",
    borderWidth: 1.3,
    borderColor: C.border,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 7,
  },

  focused: {
    borderColor: C.blue,
    backgroundColor: "#FFFFFF",
  },

  errorBorder: {
    borderColor: C.red,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 49,
    paddingVertical: 0,
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    outlineStyle: "none",
  } as any,

  middle: {
    height: 53,
    justifyContent: "center",
    alignItems: "center",
    width: 17,
  },

  hint: {
    color: C.muted,
    fontSize: 10,
    marginTop: 8,
  },
});
