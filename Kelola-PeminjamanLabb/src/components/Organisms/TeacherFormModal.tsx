
import React, {
  useEffect,
  useState,
} from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import FormField from "../Molecules/FormField";
import FormModal from "../Molecules/FormModal";

import type {
  Teacher,
} from "../Molecules/TeacherCard";

// ==================== TYPES ====================

export type TeacherInput = {
  nama: string;
  nip: string;
  email: string;
  password: string;
};

type Props = {
  visible: boolean;
  mode: "add" | "edit";
  initial: Teacher | null;
  allTeachers: Teacher[];
  onClose: () => void;
  onSubmit: (
    input: TeacherInput
  ) => void | Promise<void>;
};

type Errors = Partial<
  Record<
    "nama" | "nip" | "email" | "password",
    string
  >
>;

// ==================== COLORS ====================

const C = {
  blue: "#2859D8",
  muted: "#74829A",
};

// ==================== MAIN MODAL ====================
type Errors = Partial<
  Record<"nama" | "nip" | "email" | "password", string>
>;

export default function TeacherFormModal({
  visible,
  mode,
  initial,
  allTeachers,
  onClose,
  onSubmit,
}: Props) {
  // ==================== STATE ====================

  const [nama, setNama] = useState("");
  const [nip, setNip] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [errors, setErrors] =
    useState<Errors>({});

  // ==================== INITIAL DATA ====================

  useEffect(() => {
    if (!visible) return;

    setNama(initial?.nama ?? "");
    setNip(initial?.nip ?? "");
    setEmail(initial?.email ?? "");

    // Password lama tidak ditampilkan.
    setPassword("");
    setShowPassword(false);
    setErrors({});
  }, [visible, mode, initial?.id]);

  // ==================== HELPERS ====================

  const clearError = (
    key: keyof Errors
  ) => {
    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));
  };

  // ==================== VALIDATION ====================

  const validate = () => {
    const next: Errors = {};
    const normalizedEmail = email.trim().toLowerCase();

    const cleanName = nama.trim();
    const cleanNip = nip.trim();
    const cleanEmail =
      email.trim().toLowerCase();

    const otherTeachers =
      allTeachers.filter(
        (teacher) =>
          teacher.id !== initial?.id
      );

    // NAMA
    if (!cleanName) {
      next.nama = "Nama guru wajib diisi.";
    } else if (
      cleanName.length < 2 ||
      cleanName.length > 100
    ) {
      next.nama =
        "Nama harus terdiri dari 2–100 karakter.";
    }

    // NIP
    if (!cleanNip) {
      next.nip = "NIP wajib diisi.";
    } else if (
      !/^\d{8,18}$/.test(cleanNip)
    ) {
      next.nip =
        "NIP harus berupa 8–18 digit angka.";
    } else if (
      otherTeachers.some(
        (teacher) =>
          String(teacher.nip ?? "").trim() ===
          cleanNip
      )
    ) {
      next.nip = "NIP sudah terdaftar.";
    if (!nama.trim()) {
      next.nama = "Nama guru wajib diisi";
    } else if (nama.trim().length < 2 || nama.trim().length > 100) {
      next.nama = "Nama harus terdiri dari 2 sampai 100 karakter";
    }

    // EMAIL
    if (!cleanEmail) {
      next.email = "Email wajib diisi.";
    } else if (
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        cleanEmail
      )
    ) {
      next.email =
        "Format email tidak valid.";
    } else if (
      otherTeachers.some(
        (teacher) =>
          String(teacher.email ?? "")
            .trim()
            .toLowerCase() === cleanEmail
      )
    ) {
      next.email =
        "Email sudah terdaftar.";
    }

    // PASSWORD
    if (
      mode === "add" &&
      password.length === 0
    ) {
      next.password =
        "Password wajib diisi.";
    } else if (
      password.length > 0 &&
      password.length < 8
    ) {
      next.password =
        "Password minimal 8 karakter.";
    } else if (
      password.length > 128
    ) {
      next.password =
        "Password maksimal 128 karakter.";
    if (!normalizedEmail) {
      next.email = "Email wajib diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      next.email = "Format email tidak valid";
    } else if (
      allTeachers.some(
        (item) =>
          item.id !== initial?.id &&
          item.email?.toLowerCase() === normalizedEmail,
      )
    ) {
      next.email = "Email sudah terdaftar";
    }

    if (mode === "add" && !password) {
      next.password = "Password wajib diisi";
    } else if (password && password.length < 8) {
      next.password = "Password minimal 8 karakter";
    } else if (password.length > 128) {
      next.password = "Password maksimal 128 karakter";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  // ==================== SUBMIT ====================

  const handleSubmit = async () => {
    if (!validate()) return;

    await onSubmit({
      nama: nama.trim(),
      nip: nip.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
  };

  const firstError =
    Object.values(errors).find(Boolean);

  // ==================== RENDER ====================

  return (
    <FormModal
      visible={visible}
      title={
        mode === "add"
          ? "Tambah Akun Guru"
          : "Edit Akun Guru"
      }
      subtitle={
        mode === "add"
          ? "Lengkapi data akun Guru"
          : initial?.nama ??
            "Perbarui data akun Guru"
      }
      submitLabel={
        mode === "add"
          ? "Simpan Akun"
          : "Simpan Perubahan"
      }
      title={mode === "add" ? "Tambah Akun Guru" : "Edit Akun Guru"}
      subtitle="Nama, NIP, email, dan password"
      submitLabel={mode === "add" ? "Simpan Akun" : "Simpan Perubahan"}
      onClose={onClose}
      onSubmit={handleSubmit}
      errorMessage={firstError}
    >
      {/* NAMA GURU */}
      <FormField
        label="Nama Guru"
        icon="person-outline"
        placeholder="Nama lengkap guru"
        value={nama}
        onChangeText={(value) => {
          setNama(value);
          clearError("nama");
        }}
        error={errors.nama}
        autoCapitalize="words"
      />

      {/* NIP */}
      <FormField
        label="Nomor Induk Pegawai (NIP)"
        icon="card-outline"
        placeholder="Masukkan NIP"
        value={nip}
        onChangeText={(value) => {
          setNip(
            value.replace(/[^0-9]/g, "")
          );
          clearError("nip");
        }}
        error={errors.nip}
        keyboardType="number-pad"
        autoCapitalize="none"
      />

      {/* EMAIL */}
      <FormField
        label="Email Guru"
        icon="mail-outline"
        placeholder="nama@gmail.com"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          clearError("email");
        }}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {/* PASSWORD */}
      <FormField
        label={
          mode === "add"
            ? "Password"
            : "Password Baru (Opsional)"
        }
        label="Email Google"
        icon="mail-outline"
        placeholder="nama@gmail.com"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          clearError("email");
        }}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <FormField
        label="Password"
        icon="lock-closed-outline"
        placeholder={
          mode === "add"
            ? "Minimal 8 karakter"
            : "Kosongkan jika tidak diubah"
            : "Kosongkan jika tidak ingin mengubah"
        }
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          clearError("password");
        }}
        error={errors.password}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
      />

      {/* TAMPILKAN PASSWORD */}
      <Pressable
        onPress={() =>
          setShowPassword((previous) => !previous)
        }
        accessibilityRole="button"
        accessibilityLabel={
          showPassword
            ? "Sembunyikan password"
            : "Lihat password"
        }
        style={styles.passwordToggle}
      >
        <Ionicons
          name={
            showPassword
              ? "eye-off-outline"
              : "eye-outline"
          }
          size={17}
          color={C.blue}
        />

        <Text style={styles.passwordToggleText}>
          {showPassword
            ? "Sembunyikan Password"
            : "Lihat Password"}
        </Text>
      </Pressable>

      {mode === "edit" && (
        <Text style={styles.passwordHint}>
          Kosongkan password apabila tidak
          ingin mengubah password sebelumnya.
        </Text>
      )}
    </FormModal>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  passwordToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    paddingVertical: 7,
    marginTop: 2,
  },

  passwordToggleText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "700",
  },

  passwordHint: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 3,
    marginBottom: 5,
  },
});
