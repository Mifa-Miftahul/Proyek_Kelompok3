
import React, {
  useEffect,
  useState,
} from "react";

import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import type {
  Equipment,
} from "../Molecules/EquipmentRow";

import FormModal from "../Molecules/FormModal";
import FormField from "../Molecules/FormField";

// ==================== TYPES ====================

export type EquipmentInput = {
  nama: string;
  jumlah: number;
};

type Props = {
  visible: boolean;
  mode: "add" | "edit";
  labName: string;
  initial: Equipment | null;
  existing: Equipment[];
  onClose: () => void;
  onSubmit: (
    input: EquipmentInput
  ) => void | Promise<void>;
};

type Errors = Partial<
  Record<"nama" | "jumlah", string>
>;

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  heading: "#132445",
  muted: "#74829A",
  red: "#CE4653",
};

// ==================== MODAL ====================

export default function EquipmentFormModal({
  visible,
  mode,
  labName,
  initial,
  existing,
  onClose,
  onSubmit,
}: Props) {
  const [nama, setNama] = useState("");
  const [jumlah, setJumlah] = useState("");

  const [errors, setErrors] =
    useState<Errors>({});

  // Isi ulang form saat dibuka.
  useEffect(() => {
    if (!visible) return;

    setNama(initial?.nama ?? "");

    setJumlah(
      initial
        ? String(initial.jumlah)
        : ""
    );

    setErrors({});
  }, [visible, mode, initial?.id]);

  // ==================== VALIDATION ====================

  const validate = () => {
    const next: Errors = {};

    const normalizedName =
      nama.trim().toLowerCase();

    if (!nama.trim()) {
      next.nama =
        "Nama perangkat wajib diisi.";
    } else if (
      existing.some(
        (item) =>
          item.id !== initial?.id &&
          item.nama.trim().toLowerCase() ===
            normalizedName
      )
    ) {
      next.nama =
        "Perangkat dengan nama tersebut sudah ada di laboratorium ini.";
    }

    const quantity = Number(jumlah);

    if (!jumlah.trim()) {
      next.jumlah =
        "Jumlah perangkat wajib diisi.";
    } else if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      next.jumlah =
        "Jumlah harus bilangan bulat minimal 1.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) {
      console.warn(
        "[SILAKOM] Validasi perangkat gagal:",
        next
      );

      return false;
    }

    return true;
  };

  // ==================== SUBMIT ====================

  const handleSubmit = async () => {
    if (!validate()) return;

    await onSubmit({
      nama: nama.trim(),
      jumlah: Number(jumlah),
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
          ? "Tambah Perangkat"
          : "Edit Perangkat"
      }
      subtitle={labName}
      submitLabel={
        mode === "add"
          ? "Tambah Perangkat"
          : "Simpan Perubahan"
      }
      onClose={onClose}
      onSubmit={handleSubmit}
      errorMessage={firstError}
    >
      {/* LAB SELECTED */}
      <View style={styles.labInfo}>
        <View style={styles.labIcon}>
          <Ionicons
            name="business-outline"
            size={22}
            color={C.blue}
          />
        </View>

        <View style={styles.labTextArea}>
          <Text style={styles.labLabel}>
            PERANGKAT UNTUK
          </Text>

          <Text style={styles.labName}>
            {labName || "Laboratorium"}
          </Text>
        </View>

        <Ionicons
          name="checkmark-circle"
          size={21}
          color={C.cyan}
        />
      </View>

      {/* SECTION HEADER */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons
            name="hardware-chip-outline"
            size={22}
            color={C.blue}
          />
        </View>

        <View style={styles.sectionHeadingText}>
          <Text style={styles.stepText}>
            DATA INVENTARIS
          </Text>

          <Text style={styles.sectionTitle}>
            Informasi Perangkat
          </Text>

          <Text style={styles.sectionDescription}>
            Lengkapi nama dan jumlah unit
            perangkat.
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* NAMA PERANGKAT */}
      <FormField
        label="Nama Perangkat"
        icon="hardware-chip-outline"
        placeholder="Contoh: Komputer"
        value={nama}
        onChangeText={(value) => {
          setNama(value);

          setErrors((previous) => ({
            ...previous,
            nama: undefined,
          }));
        }}
        error={errors.nama}
        autoCapitalize="words"
      />

      {/* JUMLAH */}
      <FormField
        label="Jumlah Perangkat"
        icon="layers-outline"
        placeholder="Contoh: 30"
        value={jumlah}
        onChangeText={(value) => {
          setJumlah(
            value.replace(/[^0-9]/g, "")
          );

          setErrors((previous) => ({
            ...previous,
            jumlah: undefined,
          }));
        }}
        error={errors.jumlah}
        keyboardType="number-pad"
      />

      {/* QUANTITY HINT */}
      <View style={styles.quantityHint}>
        <Ionicons
          name="cube-outline"
          size={20}
          color={C.cyan}
        />

        <Text style={styles.quantityHintText}>
          Jumlah menunjukkan total unit
          perangkat yang tercatat pada
          laboratorium ini.
        </Text>
      </View>

      {/* NOTICE */}
      <View style={styles.notice}>
        <Ionicons
          name="information-circle-outline"
          size={20}
          color={C.blue}
        />

        <Text style={styles.noticeText}>
          Gunakan nama perangkat yang berbeda
          untuk setiap jenis inventaris dalam
          satu laboratorium.
        </Text>
      </View>
    </FormModal>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  labInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#F2F6FF",
    borderWidth: 1,
    borderColor: "#DCE8FF",
    borderRadius: 15,
    marginBottom: 25,
  },

  labIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#DFEAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  labTextArea: {
    flex: 1,
    minWidth: 0,
  },

  labLabel: {
    color: C.blue,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 5,
  },

  labName: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  sectionIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeadingText: {
    flex: 1,
  },

  stepText: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 4,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginTop: 16,
    marginBottom: 19,
  },

  quantityHint: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginTop: 6,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "#E1F7F3",
  },

  quantityHintText: {
    flex: 1,
    color: C.heading,
    fontSize: 11,
    lineHeight: 18,
  },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    backgroundColor: "#E8EFFF",
    borderRadius: 13,
    padding: 13,
    marginTop: 17,
  },

  noticeText: {
    flex: 1,
    color: C.heading,
    fontSize: 11,
    lineHeight: 18,
  },
});
