
import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";

import FormLabel from "./FormLabel";
import InputError from "./InputError";

type Props = TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
};

const C = {
  blue: "#2859D8",
  heading: "#132445",
  border: "#DCE5F3",
  red: "#CE4653",
};

export default function BookingTextInput({
  label,
  required = false,
  error,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const [focused, setFocused] =
    useState(false);

  return (
    <View style={styles.container}>
      <FormLabel
        label={label}
        required={required}
      />

      <TextInput
        {...inputProps}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor="#94A3B8"
        style={[
          styles.input,
          inputProps.multiline &&
            styles.multiline,
          focused && styles.focused,
          !!error && styles.errorBorder,
          style,
        ]}
      />

      <InputError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 17,
  },

  input: {
    minHeight: 53,
    borderWidth: 1.3,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: C.heading,
    fontSize: 13,
    fontWeight: "500",
    backgroundColor: "#F8FAFF",
  },

  multiline: {
    minHeight: 108,
    paddingTop: 13,
    textAlignVertical: "top",
  },

  focused: {
    borderColor: C.blue,
    backgroundColor: "#FFFFFF",
  },

  errorBorder: {
    borderColor: C.red,
    backgroundColor: "#FFFAFA",
  },
});
