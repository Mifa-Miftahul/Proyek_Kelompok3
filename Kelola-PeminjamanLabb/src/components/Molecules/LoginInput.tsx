import { useRef, useState } from "react";
import {
  Animated,
  Easing,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type LoginInputProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  icon: keyof typeof Ionicons.glyphMap;
  secureTextEntry?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  maxLength?: number;
  error?: string;
};

const COLORS = {
  primary: "#1D4ED8",
  primarySoft: "#F3F7FF",
  text: "#0F172A",
  muted: "#64748B",
  placeholder: "#94A3B8",
  border: "#D9E3EF",
  white: "#FFFFFF",
  red: "#DC2626",
  paleRed: "#FFF7F7",
};

export default function LoginInput({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  showPassword = false,
  onTogglePassword,
  keyboardType = "default",
  returnKeyType = "next",
  onSubmitEditing,
  autoCapitalize = "none",
  autoCorrect = false,
  maxLength,
  error,
}: LoginInputProps) {
  const [focused, setFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const animateFocus = (toValue: number) => {
    Animated.timing(focusAnim, {
      toValue,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.border, COLORS.primary],
  });

  const backgroundColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLORS.white, COLORS.primarySoft],
  });

  const iconColor = error
    ? COLORS.red
    : focused
    ? COLORS.primary
    : COLORS.muted;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <Animated.View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? COLORS.red : borderColor,
            backgroundColor: error ? COLORS.paleRed : backgroundColor,
          },
        ]}
      >
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={19} color={iconColor} />
        </View>

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => {
            setFocused(true);
            animateFocus(1);
          }}
          onBlur={() => {
            setFocused(false);
            animateFocus(0);
          }}
          secureTextEntry={secureTextEntry && !showPassword}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          maxLength={maxLength}
          selectionColor={COLORS.primary}
          accessibilityLabel={label}
        />

        {secureTextEntry && onTogglePassword && (
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={onTogglePassword}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? "Sembunyikan password" : "Tampilkan password"
            }
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={focused ? COLORS.primary : COLORS.muted}
            />
          </TouchableOpacity>
        )}
      </Animated.View>

      {!!error && (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle-outline"
            size={14}
            color={COLORS.red}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    width: "100%",
    marginBottom: 18,
  },

  label: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.2,
  },

  inputContainer: {
    width: "100%",
    minHeight: 56,
    borderWidth: 1.2,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 10,
    paddingRight: 10,
  },

  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148,163,184,0.08)",
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: 54,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
    paddingHorizontal: 0,
    ...Platform.select({
      web: {
        outlineStyle: "none",
      } as any,
    }),
  },

  eyeButton: {
    width: 38,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },

  errorRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 8,
  },

  errorText: {
    flex: 1,
    marginLeft: 6,
    color: COLORS.red,
    fontSize: 11,
    lineHeight: 17,
  },
});