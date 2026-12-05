import { useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type LoginButtonProps = {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export default function LoginButton({
  onPress,
  loading = false,
  disabled = false,
}: LoginButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = loading || disabled;

  const animateScale = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: 120,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{ scale }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animateScale(0.98)}
        onPressOut={() => animateScale(1)}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel="Masuk ke SILAKOM"
        accessibilityState={{
          disabled: isDisabled,
          busy: loading,
        }}
        style={[styles.button, isDisabled && styles.buttonDisabled]}
      >
        {loading ? (
          <View style={styles.content}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text style={styles.buttonText}>Memproses...</Text>
          </View>
        ) : (
          <View style={styles.content}>
            <Text style={styles.buttonText}>Masuk ke workspace</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

  button: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D4ED8",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 4,
  },

  buttonDisabled: {
    opacity: 0.72,
  },

  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.2,
    marginRight: 10,
  },
});