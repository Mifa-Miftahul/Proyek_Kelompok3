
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
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

const C = {
  blue: "#2859D8",
  heading: "#132445",
  muted: "#74829A",
  border: "#DCE5F3",
  red: "#CE4653",
};

export default function DateInput({
  value,
  onChange,
  error,
}: Props) {
  const [focused, setFocused] =
    useState(false);

  return (
    <View style={styles.container}>
      <FormLabel
        label="Tanggal Peminjaman"
        required
      />

      <View
        style={[
          styles.inputWrapper,
          focused && styles.focused,
          !!error && styles.errorBorder,
        ]}
      >
        <View style={styles.iconBox}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={C.blue}
          />
        </View>

        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#94A3B8"
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={10}
          accessibilityLabel="Tanggal peminjaman"
          style={styles.input}
        />
      </View>

      {!error && (
        <View style={styles.hintRow}>
          <Ionicons
            name="information-circle-outline"
            size={14}
            color={C.muted}
          />
          <Text style={styles.hint}>
            Contoh: 2026-12-15
          </Text>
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

  inputWrapper: {
    minHeight: 54,
    backgroundColor: "#F8FAFF",
    borderWidth: 1.3,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  focused: {
    borderColor: C.blue,
    backgroundColor: "#FFFFFF",
  },

  errorBorder: {
    borderColor: C.red,
  },

  iconBox: {
    width: 35,
    height: 35,
    backgroundColor: "#E8EFFF",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    paddingVertical: 0,
    fontSize: 13,
    fontWeight: "600",
    color: C.heading,
    outlineStyle: "none",
  } as any,

  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },

  hint: {
    color: C.muted,
    fontSize: 10,
  },
});
